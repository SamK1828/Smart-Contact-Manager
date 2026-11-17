package com.smart.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.smart.models.ApiContactResponse;
import com.smart.models.Contact;
import com.smart.models.ContactForm;
import com.smart.service.ContactService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/contacts")
public class ContactApiController {
    private final ContactService contactService;

    public ContactApiController(ContactService contactService) {
        this.contactService = contactService;
    }

    @GetMapping
    List<ApiContactResponse> list(
            @AuthenticationPrincipal UserDetails principal,
            @RequestParam(name = "q", required = false) String query,
            @RequestParam(name = "tag", required = false) String tag,
            @RequestParam(defaultValue = "false") boolean favorites,
            @RequestParam(defaultValue = "name") String sort) {
        String sortOrder = "recent".equals(sort) ? "recent" : "name";
        return contactService.findContacts(principal, query, favorites, tag, sortOrder).stream()
                .map(ApiContactResponse::from)
                .toList();
    }

    @GetMapping("/{contactId}")
    ApiContactResponse get(
            @AuthenticationPrincipal UserDetails principal,
            @PathVariable int contactId) {
        return ApiContactResponse.from(contactService.findContact(principal, contactId));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    ApiContactResponse create(
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody ContactForm form) {
        return ApiContactResponse.from(contactService.createContact(principal, form));
    }

    @PutMapping("/{contactId}")
    ApiContactResponse update(
            @AuthenticationPrincipal UserDetails principal,
            @PathVariable int contactId,
            @Valid @RequestBody ContactForm form) {
        return ApiContactResponse.from(contactService.updateContact(principal, contactId, form));
    }

    @DeleteMapping("/{contactId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(
            @AuthenticationPrincipal UserDetails principal,
            @PathVariable int contactId) {
        contactService.deleteContact(principal, contactId);
    }

    @PostMapping("/{contactId}/favorite")
    ApiContactResponse toggleFavorite(
            @AuthenticationPrincipal UserDetails principal,
            @PathVariable int contactId) {
        Contact contact = contactService.toggleFavorite(principal, contactId);
        return ApiContactResponse.from(contact);
    }
}
