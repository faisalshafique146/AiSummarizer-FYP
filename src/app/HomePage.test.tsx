import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import userEvent from "@testing-library/user-event";
import ToastProvider from "../components/ui/ToastProvider";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthContextValue, AuthenticatedUser } from "../features/auth/types";
import { useAuth } from "../features/auth/useAuth";
import ThemeProvider from "../features/theme/ThemeProvider";
import HomePage from "./HomePage";

vi.mock("../features/auth/useAuth", () => ({
  useAuth: vi.fn(),
}));

const useAuthMock = vi.mocked(useAuth);

function authValue(user: AuthenticatedUser | null): AuthContextValue {
  return {
    loading: false,
    signIn: vi.fn<AuthContextValue["signIn"]>(),
    signOut: vi.fn<AuthContextValue["signOut"]>(),
    signUp: vi.fn<AuthContextValue["signUp"]>(),
    user,
  };
}

beforeEach(() => {
  useAuthMock.mockReset();
});

describe("HomePage authentication states", () => {
  it("presents account entry points to signed-out visitors", () => {
    useAuthMock.mockReturnValue(authValue(null));

    render(
      <ThemeProvider>
        <MemoryRouter>
          <HomePage />
        </MemoryRouter>
      </ThemeProvider>,
      { wrapper: ToastProvider },
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Keep the point. Cut the length." }),
    ).toBeVisible();
    expect(screen.getByRole("link", { name: "Start summarizing" })).toHaveAttribute(
      "href",
      "/sign-up",
    );
    expect(
      screen.queryByRole("textbox", { name: "Text to summarize" }),
    ).not.toBeInTheDocument();
  });

  it("shows the summarizer and confirms sign-out only after it succeeds", async () => {
    const user = userEvent.setup();
    const auth = authValue({
      displayName: "Ada Reader",
      email: "ada@example.com",
      uid: "user-1",
    });
    vi.mocked(auth.signOut).mockRejectedValueOnce(new Error("private")).mockResolvedValueOnce();
    useAuthMock.mockReturnValue(auth);

    render(
      <ThemeProvider>
        <MemoryRouter>
          <HomePage />
        </MemoryRouter>
      </ThemeProvider>,
      { wrapper: ToastProvider },
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Create a new summary." }),
    ).toBeVisible();
    const source = screen.getByRole("textbox", { name: "Text to summarize" });
    await user.type(source, "Keep this draft.");
    // jsdom does not implement native modal methods.
    const dialog = screen.getByRole<HTMLDialogElement>("dialog", { hidden: true });
    dialog.showModal = () => { dialog.open = true; };
    dialog.close = () => { dialog.open = false; };
    const button = screen.getByRole("button", { name: "Sign out of HiSumz" });
    await user.click(button);
    expect(screen.getByRole("dialog", { name: "Sign out of HiSumz?" })).toBeVisible();
    expect(dialog).toHaveAccessibleDescription(/clears your source text and summary/);
    await user.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(dialog).not.toBeVisible();
    expect(auth.signOut).not.toHaveBeenCalled();
    expect(source).toHaveValue("Keep this draft.");

    await user.click(button);
    await user.click(within(dialog).getByRole("button", { name: "Sign out" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Sign-out failed.");
    expect(screen.queryByText("You’re signed out.")).not.toBeInTheDocument();
    await user.click(button);
    await user.click(within(dialog).getByRole("button", { name: "Sign out" }));
    expect(await screen.findByText("You’re signed out.")).toBeVisible();
    expect(auth.signOut).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
