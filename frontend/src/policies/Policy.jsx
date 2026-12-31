export default function Policy({ page = "privacy" }) {
  const isPrivacy = page === "privacy";

  return (
    <article className="policy-page">
      <h1 className="mb-4 text-3xl font-semibold">
        {isPrivacy ? "Privacy Policy" : "Terms and Conditions"}
      </h1>

      <p className="mb-8 text-sm">
        Enterprise RAG Document Assistant
      </p>

      <div className="space-y-6 leading-7">
        {isPrivacy ? (
          <>
            <section>
              <h2 className="text-xl font-semibold">Data collection</h2>
              <p>
                The application processes uploaded documents, questions,
                generated answers and conversation history.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold">Document processing</h2>
              <p>
                Uploaded files are converted into searchable passages.
                Relevant passages are provided to the configured language
                model to generate answers with citations.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold">Data storage</h2>
              <p>
                Document passages, embeddings and conversation history
                are stored in PostgreSQL. Anyone with workspace access
                may be able to view this information.
              </p>
            </section>

            <section>
              
              <h2 className="text-xl font-semibold">
                Cookies and session storage
              </h2>
              <p>
                The application uses a preference cookie to remember
                your selected theme for up to 365 days. Browser session
                storage remembers workspace navigation preferences.
                These preferences are not authentication credentials.
              </p>

              <h2 className="text-xl font-semibold">Data deletion</h2>
              <p>
                Users can remove documents and conversations through
                their respective management pages. Saved conversations
                may retain excerpts from deleted documents.
              </p>
            </section>
          </>
        ) : (
          <>
            <section>
              <h2 className="text-xl font-semibold">Acceptable use</h2>
              <p>
                Upload only documents you have permission to process
                and share within this workspace.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold">Content ownership</h2>
              <p>
                You retain your rights to uploaded documents and authorize
                their processing for search and question answering.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold">Answer accuracy</h2>
              <p>
                Generated answers may contain errors. Verify important
                information against the original documents and citations.
              </p>
            </section>
          </>
        )}
      </div>
    </article>
  );
}
