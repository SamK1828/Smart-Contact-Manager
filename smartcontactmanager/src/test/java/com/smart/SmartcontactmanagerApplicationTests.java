package com.smart;

import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import com.smart.dao.ContactRepository;
import com.smart.dao.UserRepository;
import com.smart.models.User;

@SpringBootTest
@AutoConfigureMockMvc
class SmartcontactmanagerApplicationTests {
    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ContactRepository contactRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    void clearDatabase() {
        contactRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    void unauthenticatedApiRequestsReturnUnauthorized() throws Exception {
        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/contacts"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void sessionCsrfTokenRequiresMatchingHeaderForRegistrationApi() throws Exception {
        MvcResult tokenResponse = mockMvc.perform(get("/api/csrf"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andReturn();

        String token = com.jayway.jsonpath.JsonPath.read(
                tokenResponse.getResponse().getContentAsString(), "$.token");
        MockHttpSession session = (MockHttpSession) tokenResponse.getRequest().getSession(false);
        assertNotNull(session);

        mockMvc.perform(post("/api/auth/register")
                        .session(session)
                        .contentType("application/json")
                        .content("""
                                {"name":"Casey Example","email":"casey@example.com","password":"correct-horse-10","about":"","agreement":true}
                                """))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/auth/register")
                        .session(session)
                        .header("X-CSRF-TOKEN", token)
                        .contentType("application/json")
                        .content("""
                                {"name":"Casey Example","email":"casey@example.com","password":"correct-horse-10","about":"","agreement":true}
                                """))
                .andExpect(status().isCreated());
    }

    @Test
    void registrationValidatesAgreementAndLoginReturnsCurrentUser() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .with(csrf())
                        .contentType("application/json")
                        .content("""
                                {"name":"Taylor Example","email":"taylor@example.com","password":"correct-horse-10","about":"","agreement":false}
                                """))
                .andExpect(status().isBadRequest());
        assertTrue(userRepository.findByEmailIgnoreCase("taylor@example.com").isEmpty());

        mockMvc.perform(post("/api/auth/register")
                        .with(csrf())
                        .contentType("application/json")
                        .content("""
                                {"name":"Taylor Example","email":"Taylor@example.com","password":"correct-horse-10","about":"","agreement":true}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.email").value("taylor@example.com"))
                .andExpect(jsonPath("$.about").value("Building my contact network."));

        User user = userRepository.findByEmailIgnoreCase("taylor@example.com").orElseThrow();
        assertNotEquals("correct-horse-10", user.getPassword());
        assertTrue(passwordEncoder.matches("correct-horse-10", user.getPassword()));

        MockHttpSession session = signIn("taylor@example.com", "correct-horse-10");
        mockMvc.perform(get("/api/auth/me").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Taylor Example"));
    }

    @Test
    void contactApiSupportsSearchFavoritesCrudAndOwnership() throws Exception {
        userRepository.saveAndFlush(createUser("owner@example.com"));
        userRepository.saveAndFlush(createUser("other@example.com"));
        MockHttpSession ownerSession = signIn("owner@example.com", "correct-horse-10");
        MockHttpSession otherSession = signIn("other@example.com", "correct-horse-10");

        MvcResult created = mockMvc.perform(post("/api/contacts")
                        .session(ownerSession)
                        .with(csrf())
                        .contentType("application/json")
                        .content("""
                                {"contactName":"Jordan","secondName":"Lee","phone":"+1 555 0100","work":"Design Studio","description":"Met at a conference","tags":"Work, Client, work"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.tags").value("work,client"))
                .andExpect(jsonPath("$.favorite").value(false))
                .andReturn();

        int contactId = com.jayway.jsonpath.JsonPath.read(
                created.getResponse().getContentAsString(), "$.id");

        mockMvc.perform(get("/api/contacts")
                        .session(ownerSession)
                        .param("q", "STUDIO")
                        .param("tag", "CLIENT"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].contactName").value("Jordan"));

        mockMvc.perform(get("/api/contacts")
                        .session(ownerSession)
                        .param("q", "%"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
        mockMvc.perform(get("/api/contacts")
                        .session(ownerSession)
                        .param("tag", "_"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        mockMvc.perform(get("/api/contacts/{id}", contactId).session(otherSession))
                .andExpect(status().isNotFound());

        mockMvc.perform(post("/api/contacts/{id}/favorite", contactId)
                        .session(ownerSession)
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.favorite").value(true));

        mockMvc.perform(get("/api/contacts")
                        .session(ownerSession)
                        .param("favorites", "true"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));

        mockMvc.perform(put("/api/contacts/{id}", contactId)
                        .session(ownerSession)
                        .with(csrf())
                        .contentType("application/json")
                        .content("""
                                {"contactName":"Jordan Updated","secondName":"Lee","phone":"+1 555 0101","work":"Studio","description":"","tags":"friends"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.contactName").value("Jordan Updated"));

        mockMvc.perform(delete("/api/contacts/{id}", contactId)
                        .session(ownerSession)
                        .with(csrf()))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/contacts").session(ownerSession))
                .andExpect(status().isOk())
                .andExpect(content().json("[]"));
    }

    @Test
    void profileAndPasswordEndpointsPersistChanges() throws Exception {
        userRepository.saveAndFlush(createUser("profile@example.com"));
        MockHttpSession session = signIn("profile@example.com", "correct-horse-10");

        mockMvc.perform(put("/api/user/profile")
                        .session(session)
                        .with(csrf())
                        .contentType("application/json")
                        .content("""
                                {"name":"Taylor Updated","about":"Updated profile"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Taylor Updated"));

        mockMvc.perform(post("/api/user/password")
                        .session(session)
                        .with(csrf())
                        .contentType("application/json")
                        .content("""
                                {"currentPassword":"correct-horse-10","newPassword":"another-correct-pass-11","confirmPassword":"another-correct-pass-11"}
                                """))
                .andExpect(status().isOk());

        assertTrue(passwordEncoder.matches(
                "another-correct-pass-11",
                userRepository.findByEmailIgnoreCase("profile@example.com").orElseThrow().getPassword()));
    }

    @Test
    void backendRootIdentifiesSeparateFrontend() throws Exception {
        mockMvc.perform(get("/"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.service").value("Smart Contact Manager API"))
                .andExpect(jsonPath("$.frontend").value("http://localhost:5173"));
    }

    @Test
    void successfulLoginUpgradesLegacyPlaintextPassword() throws Exception {
        User legacyUser = createUser("legacy@example.com");
        legacyUser.setPassword("legacy-password");
        userRepository.saveAndFlush(legacyUser);

        signIn("legacy@example.com", "legacy-password");

        String upgradedPassword = userRepository.findByEmailIgnoreCase("legacy@example.com")
                .orElseThrow()
                .getPassword();
        assertNotEquals("legacy-password", upgradedPassword);
        assertTrue(passwordEncoder.matches("legacy-password", upgradedPassword));
    }

    private User createUser(String email) {
        User user = new User();
        user.setName("Test User");
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode("correct-horse-10"));
        user.setAbout("Test account");
        user.setRole("ROLE_USER");
        user.setEnabled(true);
        return user;
    }

    private MockHttpSession signIn(String email, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/do_login")
                        .with(csrf())
                        .param("email", email)
                        .param("password", password))
                .andExpect(status().isNoContent())
                .andReturn();
        return (MockHttpSession) result.getRequest().getSession(false);
    }
}
