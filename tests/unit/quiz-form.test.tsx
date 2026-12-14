import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/server/actions/learn", () => ({
  submitQuizAction: vi.fn(async () => ({
    status: "graded",
    passed: false,
    scorePercent: 50,
    passPercent: 100,
    correctCount: 1,
    totalCount: 2,
    results: [],
  })),
}));

import { QuizForm } from "@/components/learn/quiz-form";
import { submitQuizAction } from "@/server/actions/learn";

const questions = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    position: 1,
    prompt: "Pick the even numbers.",
    kind: "multiple" as const,
    options: [
      { id: "a", text: "2" },
      { id: "b", text: "3" },
      { id: "c", text: "4" },
    ],
  },
];

describe("QuizForm", () => {
  it("keeps the learner's answers after a graded attempt", async () => {
    render(
      <QuizForm
        quizId="q1"
        lessonSlug="l1"
        passPercent={100}
        questions={questions}
        alreadyPassed={false}
      />,
    );
    const two = screen.getByLabelText("2");
    await userEvent.click(two);
    await userEvent.click(screen.getByRole("button", { name: "Check my answers" }));
    expect(await screen.findByText(/Not passed yet/)).toBeInTheDocument();
    expect(screen.queryByTestId("celebration")).not.toBeInTheDocument();
    expect(screen.getByLabelText("2")).toBeChecked();
    // Adding one more answer keeps the first one too.
    await userEvent.click(screen.getByLabelText("4"));
    expect(screen.getByLabelText("2")).toBeChecked();
    expect(screen.getByLabelText("4")).toBeChecked();
  });

  it("celebrates a pass, hidden from screen readers", async () => {
    vi.mocked(submitQuizAction).mockResolvedValueOnce({
      status: "graded",
      passed: true,
      scorePercent: 100,
      passPercent: 100,
      correctCount: 1,
      totalCount: 1,
      results: [],
    });
    render(
      <QuizForm
        quizId="q1"
        lessonSlug="l1"
        passPercent={100}
        questions={questions}
        alreadyPassed={false}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Check my answers" }));
    expect(await screen.findByTestId("celebration")).toHaveAttribute("aria-hidden", "true");
  });

  it("never renders correct answers before grading", () => {
    render(
      <QuizForm
        quizId="q1"
        lessonSlug="l1"
        passPercent={100}
        questions={questions}
        alreadyPassed={false}
      />,
    );
    expect(screen.queryByText("Correct answer")).not.toBeInTheDocument();
  });
});
