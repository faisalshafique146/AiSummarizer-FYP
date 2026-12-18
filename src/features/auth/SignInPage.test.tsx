import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FirebaseError } from "firebase/app";
import { MemoryRouter, Route, Routes } from "react-router";
import ToastProvider from "../../components/ui/ToastProvider";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ThemeProvider from "../theme/ThemeProvider";
import SignInPage from "./SignInPage";
import type { AuthContextValue } from "./types";
import { useAuth } from "./useAuth";

vi.mock("./useAuth", () => ({
  useAuth: vi.fn(),
}));

const useAuthMock = vi.mocked(useAuth);
const signIn = vi.fn<AuthContextValue["signIn"]>();

function renderSignInPage() {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={["/sign-in"]}>
        <Routes>
          <Route path="/sign-in" element={<SignInPage />} />
          <Route path="/" element={<p>Workspace</p>} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>,
    { wrapper: ToastProvider },
  );
}

beforeEach(() => {
  useAuthMock.mockReturnValue({
    loading: false,
    signIn,
    signOut: vi.fn<AuthContextValue["signOut"]>(),
    signUp: vi.fn<AuthContextValue["signUp"]>(),
    user: null,
  });
});

describe("SignInPage", () => {
  it("lets the user show and hide their password", async () => {
    const user = userEvent.setup();
    renderSignInPage();

    const passwordInput = screen.getByLabelText("Password");
    await user.type(passwordInput, "password123");

    expect(passwordInput).toHaveAttribute("type", "password");
    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(passwordInput).toHaveAttribute("type", "text");
    expect(passwordInput).toHaveValue("password123");

    await user.click(screen.getByRole("button", { name: "Hide password" }));
    expect(passwordInput).toHaveAttribute("type", "password");
  });

  it("shows field errors instead of submitting empty credentials", async () => {
    const user = userEvent.setup();
    renderSignInPage();

    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("Email is required.")).toBeVisible();
    expect(screen.getByText("Password is required.")).toBeVisible();
    expect(screen.getByText("Check the highlighted fields to sign in.")).toBeVisible();
    expect(signIn).not.toHaveBeenCalled();
  });

  it("keeps the success toast after redirecting to the workspace", async () => {
    signIn.mockResolvedValueOnce();
    const user = userEvent.setup();
    renderSignInPage();
    await user.type(screen.getByLabelText("Email address"), "reader@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("Workspace")).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent("You’re signed in.");
    await user.click(screen.getByRole("button", { name: "Dismiss notification" }));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("maps Firebase failures to a friendly form error", async () => {
    signIn.mockRejectedValueOnce(
      new FirebaseError("auth/invalid-credential", "Internal Firebase details"),
    );
    const user = userEvent.setup();
    renderSignInPage();

    await user.type(screen.getByRole("textbox", { name: "Email address" }), "reader@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "The email or password is incorrect.",
    );
    expect(screen.queryByText("Internal Firebase details")).not.toBeInTheDocument();
  });
});
