import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import App from "./App";
import { api, refreshCsrfToken } from "./api";
import type { Contact, User } from "./types";

vi.mock("./api", () => ({
  api: {
    currentUser: vi.fn(),
    login: vi.fn(),
    logout: vi.fn(),
    register: vi.fn(),
    contacts: vi.fn(),
    contact: vi.fn(),
    createContact: vi.fn(),
    updateContact: vi.fn(),
    deleteContact: vi.fn(),
    toggleFavorite: vi.fn(),
    profile: vi.fn(),
    updateProfile: vi.fn(),
    changePassword: vi.fn(),
  },
  refreshCsrfToken: vi.fn(),
}));

const signedInUser: User = {
  id: 1,
  name: "Taylor Example",
  email: "taylor@example.com",
  about: "Test account",
};

const contact: Contact = {
  id: 42,
  contactName: "Jordan",
  secondName: "Lee",
  phone: "+1 555 0100",
  work: "Studio",
  description: "",
  tags: "friends",
  favorite: false,
};

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe("application recovery states", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(refreshCsrfToken).mockResolvedValue();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("does not treat a temporary auth request failure as a signed-out session", async () => {
    vi.mocked(api.currentUser)
      .mockRejectedValueOnce(new TypeError("fetch failed"))
      .mockRejectedValueOnce(Object.assign(new Error("Unauthenticated"), { status: 401 }));

    renderAt("/contacts");

    expect(await screen.findByRole("heading", { name: "Couldn't verify your session" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Sign in to your space." })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(await screen.findByRole("heading", { name: "Sign in to your space." })).toBeInTheDocument();
  });

  it("distinguishes a contacts load error from an empty contact list and retries", async () => {
    vi.mocked(api.currentUser).mockResolvedValue(signedInUser);
    vi.mocked(api.contacts)
      .mockRejectedValueOnce(new Error("Temporary database issue"))
      .mockResolvedValueOnce([]);

    renderAt("/contacts");

    expect(await screen.findByText("Temporary database issue")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Your list starts here" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(await screen.findByRole("heading", { name: "Your list starts here" })).toBeInTheDocument();
  });

  it("does not show an empty contact editor after an edit record fails to load", async () => {
    vi.mocked(api.currentUser).mockResolvedValue(signedInUser);
    vi.mocked(api.contact)
      .mockRejectedValueOnce(new Error("Contact could not be loaded"))
      .mockResolvedValueOnce(contact);

    renderAt("/contacts/42/edit");

    expect(await screen.findByText("Contact could not be loaded")).toBeInTheDocument();
    expect(screen.queryByRole("textbox", { name: "First name" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(await screen.findByRole("textbox", { name: "First name" })).toHaveValue("Jordan");
  });

  it("keeps a failed profile load out of the blank edit form and retries", async () => {
    vi.mocked(api.currentUser).mockResolvedValue(signedInUser);
    vi.mocked(api.profile)
      .mockRejectedValueOnce(new Error("Profile could not be loaded"))
      .mockResolvedValueOnce(signedInUser);

    renderAt("/profile");

    expect(await screen.findByText("Profile could not be loaded")).toBeInTheDocument();
    expect(screen.queryByRole("textbox", { name: "Name" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(await screen.findByRole("textbox", { name: "Name" })).toHaveValue("Taylor Example");
  });
});
