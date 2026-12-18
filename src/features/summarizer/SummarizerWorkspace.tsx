import {
  useRef,
  type ClipboardEventHandler,
  type ChangeEventHandler,
  type KeyboardEventHandler,
  type SubmitEventHandler,
} from "react";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import Panel from "../../components/ui/Panel";
import Icon from "../../components/ui/Icon";
import Textarea from "../../components/ui/Textarea";
import { useToast } from "../../components/ui/useToast";
import {
  MAX_SUMMARIZE_TEXT_LENGTH,
  MIN_SUMMARIZE_WORD_COUNT,
} from "./types";
import { useSummarizer } from "./useSummarizer";
import { countWords } from "./validation";

function CopyIcon() {
  return (
    <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 20 20">
      <path
        d="M6.75 6.75V4.5A1.75 1.75 0 0 1 8.5 2.75h7A1.75 1.75 0 0 1 17.25 4.5v7A1.75 1.75 0 0 1 15.5 13.25h-2.25m-9.75-6.5h7A1.75 1.75 0 0 1 12.25 8.5v7a1.75 1.75 0 0 1-1.75 1.75h-7A1.75 1.75 0 0 1 1.75 15.5v-7A1.75 1.75 0 0 1 3.5 6.75Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

function SummarySkeleton() {
  return (
    <div className="summary-loading" role="status">
      <div className="skeleton" />
      <div className="skeleton" />
      <div className="skeleton" />
      <div className="skeleton" />
      <div className="pt-3">
        <div className="skeleton" />
      </div>
      <span className="sr-only">Generating your summary</span>
    </div>
  );
}

function SummarizerWorkspace() {
  const {
    cancel,
    clear,
    input,
    isSubmitting,
    requestState,
    setInput,
    submit,
    summary,
  } = useSummarizer();
  const notify = useToast();
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const inputWords = countWords(input);
  const outputWords = countWords(summary);
  const remainingCharacters = MAX_SUMMARIZE_TEXT_LENGTH - input.length;
  const isNearLimit = remainingCharacters <= 1_000;
  const needsMoreWords = inputWords > 0 && inputWords < MIN_SUMMARIZE_WORD_COUNT;
  const validationError =
    requestState.status === "validation-error" ? requestState.error : null;
  const apiError = requestState.status === "api-error" ? requestState.error : null;

  const handlePaste: ClipboardEventHandler<HTMLTextAreaElement> = (event) => {
    const { selectionStart, selectionEnd } = event.currentTarget;
    const available = remainingCharacters + selectionEnd - selectionStart;
    const pasted = event.clipboardData.getData("text/plain").replace(/\r\n?/gu, "\n");
    if (pasted.length > available) {
      notify({
        tone: "warning",
        message: `Only part of your text fits. The limit is ${MAX_SUMMARIZE_TEXT_LENGTH.toLocaleString()} characters.`,
      });
    }
  };

  const handleInputChange: ChangeEventHandler<HTMLTextAreaElement> = (event) => {
    setInput(event.target.value);
  };

  const handleSubmit: SubmitEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    void submit();
  };

  const handleShortcut: KeyboardEventHandler<HTMLTextAreaElement> = (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      void submit();
    }
  };

  const resetWorkspace = (): void => {
    clear();
    notify({ tone: "info", message: summary ? "Source and summary cleared." : "Source text cleared." });
    inputRef.current?.focus();
  };

  const cancelRequest = (): void => {
    cancel();
    notify({ tone: "info", message: "Generation canceled. Your source text is still here." });
    window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  };

  const copyOutput = async (): Promise<void> => {
    try {
      if (!summary) {
        return;
      }

      await navigator.clipboard.writeText(summary);
      notify({ message: "Summary copied to your clipboard.", tone: "success" });
    } catch {
      notify({
        message: "Could not copy the summary. Select the text and copy it manually.",
        tone: "error",
      });
    }
  };

  return (
    <Panel className="summary-workspace">
      <form className="workspace-form" onSubmit={handleSubmit}>
        <section
          aria-labelledby="source-heading"
          className="source-panel"
        >
          <div className="workspace-panel-heading">
            <div>
              <h2
                className="workspace-panel-title"
                id="source-heading"
              >
                <Icon name="document" /> Source text
              </h2>
              <p className="workspace-panel-description">
                Paste an article, report, or passage to condense.
              </p>
            </div>
            {input ? (
              <Button
                className="-mr-2"
                disabled={isSubmitting}
                onClick={resetWorkspace}
                size="sm"
                variant="ghost"
              >
                Clear
              </Button>
            ) : null}
          </div>

          <label className="sr-only" htmlFor="source-text">
            Text to summarize
          </label>
          <Textarea
            aria-describedby={
              validationError
                ? "source-text-meta source-text-error"
                : "source-text-meta"
            }
            aria-invalid={Boolean(validationError)}
            className="source-editor"
            disabled={isSubmitting}
            id="source-text"
            maxLength={MAX_SUMMARIZE_TEXT_LENGTH}
            onChange={handleInputChange}
            onKeyDown={handleShortcut}
            onPaste={handlePaste}
            placeholder="Paste the full text you want to summarize here..."
            ref={inputRef}
            value={input}
          />

          {validationError ? (
            <p className="field-error" id="source-text-error" role="alert">
              {validationError.message}
            </p>
          ) : null}

          <div
            className="source-meta"
            id="source-text-meta"
          >
            <span>
              {inputWords.toLocaleString()} {inputWords === 1 ? "word" : "words"}
              {needsMoreWords
                ? ` / ${MIN_SUMMARIZE_WORD_COUNT.toLocaleString()} minimum`
                : ""}
            </span>
            {isNearLimit ? (
              <span className="limit-warning">
                {remainingCharacters.toLocaleString()} characters remaining
              </span>
            ) : (
              <span>
                {input.length.toLocaleString()} /{" "}
                {MAX_SUMMARIZE_TEXT_LENGTH.toLocaleString()} characters
              </span>
            )}
          </div>

          <div className="source-actions">
            <p className="shortcut-hint">
              Tip: press Ctrl/Command + Enter to generate
            </p>
            <div className="generate-actions">
              {isSubmitting ? (
                <Button
                  className="shrink-0"
                  onClick={cancelRequest}
                  size="lg"
                  variant="secondary"
                >
                  Cancel
                </Button>
              ) : null}
              <Button
                className="min-w-0 flex-1 sm:flex-none"
                isLoading={isSubmitting}
                loadingLabel="Generating summary..."
                size="lg"
                type="submit"
              >
                Generate summary
              </Button>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="summary-heading"
          className="summary-panel"
        >
          <div className="workspace-panel-heading">
            <div>
              <h2
                className="workspace-panel-title"
                id="summary-heading"
              >
                <Icon name="summary" /> Your summary
              </h2>
              <p className="workspace-panel-description">
                Review the result before copying or starting again.
              </p>
            </div>
            <Button
              disabled={!summary || isSubmitting}
              onClick={() => void copyOutput()}
              size="sm"
              variant="secondary"
            >
              <CopyIcon />
              Copy
            </Button>
          </div>

          <div className="summary-output">
            {isSubmitting ? <SummarySkeleton /> : null}

            {!isSubmitting && apiError ? (
              <div className="my-auto">
                <Alert title="We could not generate a summary">
                  <p>{apiError.message}</p>
                  {apiError.retryable ? (
                    <Button
                      className="mt-4"
                      onClick={() => void submit()}
                      size="sm"
                      variant="secondary"
                    >
                      Try again
                    </Button>
                  ) : null}
                </Alert>
              </div>
            ) : null}

            {!isSubmitting && summary ? (
              <>
                <p className="sr-only" role="status">
                  Summary generated. {outputWords.toLocaleString()} {outputWords === 1 ? "word" : "words"}.
                </p>
                <article className="summary-copy">
                  {summary}
                </article>
              </>
            ) : null}

            {!isSubmitting && !apiError && !summary ? (
              <div className="summary-empty">
                <span className="empty-mark" aria-hidden="true"><Icon name="summary" /></span>
                <h3 className="empty-title">
                  Nothing generated yet.
                </h3>
                <p className="empty-description">
                  Add source text, then choose Generate summary. The result will
                  stay here while you compare it with the original.
                </p>
              </div>
            ) : null}
          </div>

          <div className="summary-meta">
            {summary ? (
              <span className="summary-word-count">
                {outputWords.toLocaleString()} {outputWords === 1 ? "word" : "words"}{" "}
                in summary
              </span>
            ) : (
              <span aria-hidden="true" />
            )}
            {summary ? (
              <Button onClick={resetWorkspace} size="sm" variant="ghost">
                Start another summary
              </Button>
            ) : null}
          </div>
        </section>
      </form>
    </Panel>
  );
}

export default SummarizerWorkspace;
