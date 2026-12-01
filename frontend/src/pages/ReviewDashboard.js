import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Alert,
  Button,
  Empty,
  Input,
  Modal,
  Select,
  Spin,
  Tag,
  message,
} from "antd";

import {
  useNavigate,
} from "react-router-dom";

import {
  useSelector,
} from "react-redux";

import "../styles/scholarstream.css";


const {
  TextArea,
} = Input;


const API_BASE =
  "http://localhost:8080";


const ReviewDashboard = () => {

  const navigate =
    useNavigate();


  // ==========================================
  // AUTH
  // ==========================================

  const authState =
    useSelector(
      (state) =>
        state?.auth
    ) || {};


  const reduxUser =
    authState.user || null;


  let storedUser = null;


  try {

    const stored =
      localStorage.getItem(
        "user"
      );


    if (stored) {

      storedUser =
        JSON.parse(stored);
    }

  } catch (error) {

    console.error(
      "Stored user error:",
      error
    );
  }


  const currentUser =
    reduxUser ||
    storedUser;


  const token =
    currentUser?.token ||
    localStorage.getItem(
      "token"
    ) ||
    "";


  // ==========================================
  // STATE
  // ==========================================

  const [
    papers,
    setPapers,
  ] = useState([]);


  const [
    loading,
    setLoading,
  ] = useState(true);


  const [
    refreshing,
    setRefreshing,
  ] = useState(false);


  const [
    error,
    setError,
  ] = useState("");


  const [
    searchText,
    setSearchText,
  ] = useState("");


  const [
    statusFilter,
    setStatusFilter,
  ] = useState("ALL");


  const [
    actionLoading,
    setActionLoading,
  ] = useState(false);


  const [
    reviewModalOpen,
    setReviewModalOpen,
  ] = useState(false);


  const [
    selectedPaper,
    setSelectedPaper,
  ] = useState(null);


  const [
    decision,
    setDecision,
  ] = useState("");


  const [
    reviewComment,
    setReviewComment,
  ] = useState("");


  const [
    flagModalOpen,
    setFlagModalOpen,
  ] = useState(false);


  const [
    flagReason,
    setFlagReason,
  ] = useState("");


  // ==========================================
  // LOAD REVIEW PAPERS
  // ==========================================

  const fetchPapers =
    async (
      isRefresh = false
    ) => {

      if (isRefresh) {

        setRefreshing(true);

      } else {

        setLoading(true);
      }


      setError("");


      try {

        const response =
          await fetch(
            `${API_BASE}/api/papers/all`,
            {
              method: "GET",

              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );


        if (
          response.status ===
          401
        ) {

          throw new Error(
            "Your login session has expired."
          );
        }


        if (
          response.status ===
          403
        ) {

          throw new Error(
            "Only Reviewers can access the review workspace."
          );
        }


        if (!response.ok) {

          throw new Error(
            "Unable to load papers for review."
          );
        }


        const data =
          await response.json();


        const list =
          Array.isArray(data)

            ? data

            : (
                Array.isArray(
                  data?.content
                )
                  ? data.content
                  : []
              );


        // Reviewer only needs papers requiring review.
        const reviewPapers =
          list.filter(
            (paper) =>
              paper.status ===
                "PENDING" ||
              paper.status ===
                "FLAGGED"
          );


        setPapers(
          reviewPapers
        );


      } catch (err) {

        console.error(
          "Review dashboard error:",
          err
        );


        setError(
          err.message ||
          "Unable to load review papers."
        );


        setPapers([]);


      } finally {

        setLoading(false);
        setRefreshing(false);
      }
    };


  useEffect(() => {

    fetchPapers();

    // eslint-disable-next-line
  }, []);


  // ==========================================
  // HELPERS
  // ==========================================

  const getAuthorName =
    (paper) => {

      return (
        paper?.author?.fullName ||
        paper?.author?.username ||
        paper?.author?.name ||
        "Unknown Author"
      );
    };


  const getCategoryName =
    (paper) => {

      if (
        typeof paper?.category ===
        "string"
      ) {

        return paper.category;
      }


      return (
        paper?.category?.name ||
        paper?.category?.title ||
        "Uncategorized"
      );
    };


  const formatDate =
    (value) => {

      if (!value) {

        return "Not specified";
      }


      const date =
        new Date(value);


      if (
        Number.isNaN(
          date.getTime()
        )
      ) {

        return "Not specified";
      }


      return date
        .toLocaleDateString(
          "en-IN",
          {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }
        );
    };


  const getKeywords =
    (keywords) => {

      if (!keywords) {

        return [];
      }


      if (
        Array.isArray(
          keywords
        )
      ) {

        return keywords;
      }


      return String(keywords)
        .split(",")
        .map(
          (keyword) =>
            keyword.trim()
        )
        .filter(Boolean);
    };


  // ==========================================
  // COUNTS
  // ==========================================

  const stats =
    useMemo(() => {

      return {

        total:
          papers.length,

        pending:
          papers.filter(
            (paper) =>
              paper.status ===
              "PENDING"
          ).length,

        flagged:
          papers.filter(
            (paper) =>
              paper.status ===
              "FLAGGED"
          ).length,
      };

    }, [papers]);


  // ==========================================
  // FILTER
  // ==========================================

  const filteredPapers =
    useMemo(() => {

      const query =
        searchText
          .trim()
          .toLowerCase();


      return papers.filter(
        (paper) => {

          const matchesStatus =
            statusFilter ===
              "ALL" ||
            paper.status ===
              statusFilter;


          const searchable =
            [
              paper.title,
              paper.abstractText,
              paper.keywords,
              paper.journal,
              getAuthorName(
                paper
              ),
              getCategoryName(
                paper
              ),
            ]
              .filter(Boolean)
              .join(" ")
              .toLowerCase();


          const matchesSearch =
            !query ||
            searchable.includes(
              query
            );


          return (
            matchesStatus &&
            matchesSearch
          );
        }
      );

    }, [
      papers,
      statusFilter,
      searchText,
    ]);


  // ==========================================
  // OPEN REVIEW
  // ==========================================

  const openReview =
    (
      paper,
      selectedDecision
    ) => {

      setSelectedPaper(
        paper
      );


      setDecision(
        selectedDecision
      );


      setReviewComment(
        ""
      );


      setReviewModalOpen(
        true
      );
    };


  // ==========================================
  // APPROVE / REJECT
  // ==========================================

  const submitReview =
    async () => {

      if (
        !selectedPaper ||
        !decision
      ) {

        return;
      }


      if (
        !currentUser?.id
      ) {

        message.error(
          "Reviewer account information is missing."
        );

        return;
      }


      if (
        decision ===
          "REJECTED" &&
        !reviewComment.trim()
      ) {

        message.warning(
          "Please provide a reason before rejecting the paper."
        );

        return;
      }


      setActionLoading(true);


      try {

        const defaultComment =
          decision ===
          "APPROVED"

            ? "Paper approved by reviewer."

            : "Paper rejected by reviewer.";


        const response =
          await fetch(
            `${API_BASE}/api/reviews?paperId=${selectedPaper.id}&reviewerId=${currentUser.id}`,
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",

                Authorization:
                  `Bearer ${token}`,
              },

              body:
                JSON.stringify({
                  comments:
                    reviewComment
                      .trim() ||
                    defaultComment,

                  status:
                    decision,

                  rating: 5,
                }),
            }
          );


        if (
          response.status ===
          401
        ) {

          throw new Error(
            "Your login session has expired."
          );
        }


        if (
          response.status ===
          403
        ) {

          throw new Error(
            "You do not have permission to review this paper."
          );
        }


        if (!response.ok) {

          let backendMessage =
            "";


          try {

            const data =
              await response.json();


            backendMessage =
              data?.message ||
              data?.error ||
              "";

          } catch {

            backendMessage =
              "";
          }


          throw new Error(
            backendMessage ||
            "Unable to submit review decision."
          );
        }


        message.success(
          decision ===
            "APPROVED"

            ? "Paper approved successfully."

            : "Paper rejected successfully."
        );


        setReviewModalOpen(
          false
        );


        setSelectedPaper(
          null
        );


        setReviewComment(
          ""
        );


        await fetchPapers(
          true
        );


      } catch (err) {

        console.error(
          "Review action error:",
          err
        );


        message.error(
          err.message ||
          "Review action failed."
        );


      } finally {

        setActionLoading(false);
      }
    };


  // ==========================================
  // OPEN FLAG
  // ==========================================

  const openFlag =
    (paper) => {

      setSelectedPaper(
        paper
      );


      setFlagReason(
        ""
      );


      setFlagModalOpen(
        true
      );
    };


  // ==========================================
  // FLAG PAPER
  // ==========================================

  const submitFlag =
    async () => {

      if (
        !selectedPaper
      ) {

        return;
      }


      if (
        !flagReason.trim()
      ) {

        message.warning(
          "Please enter a reason for flagging the paper."
        );

        return;
      }


      setActionLoading(true);


      try {

        const response =
          await fetch(
            `${API_BASE}/api/papers/${selectedPaper.id}/flag?reason=${encodeURIComponent(
              flagReason.trim()
            )}`,
            {
              method: "POST",

              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );


        if (!response.ok) {

          throw new Error(
            "Unable to flag this paper."
          );
        }


        message.success(
          "Paper flagged successfully."
        );


        setFlagModalOpen(
          false
        );


        setFlagReason(
          ""
        );


        setSelectedPaper(
          null
        );


        await fetchPapers(
          true
        );


      } catch (err) {

        console.error(
          "Flag error:",
          err
        );


        message.error(
          err.message ||
          "Unable to flag paper."
        );


      } finally {

        setActionLoading(false);
      }
    };


  // ==========================================
  // PDF
  // ==========================================

  const openPdf =
    async (paper) => {

      try {

        message.loading({
          content:
            "Opening PDF...",
          key:
            "review-pdf",
        });


        const response =
          await fetch(
            `${API_BASE}/api/papers/review/download/${paper.id}`,
            {
              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );


        if (!response.ok) {

          throw new Error(
            "Unable to open research PDF."
          );
        }


        const blob =
          await response.blob();


        const url =
          window.URL
            .createObjectURL(
              blob
            );


        window.open(
          url,
          "_blank",
          "noopener,noreferrer"
        );


        setTimeout(
          () => {

            window.URL
              .revokeObjectURL(
                url
              );

          },
          60000
        );


        message.success({
          content:
            "PDF opened.",
          key:
            "review-pdf",
        });


      } catch (err) {

        console.error(
          err
        );


        message.error({
          content:
            err.message,
          key:
            "review-pdf",
        });
      }
    };


  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {

    return (

      <div
        className=
          "ss-page-loader"
      >

        <Spin
          size="large"
        />


        <span>
          Loading review workspace...
        </span>

      </div>
    );
  }


  // ==========================================
  // UI
  // ==========================================

  return (

    <div
      className=
        "ss-review-page"
    >

      {/* =====================================
          HEADER
      ====================================== */}

      <section
        className=
          "ss-review-header"
      >

        <div>

          <div
            className=
              "ss-section-label"
          >
            REVIEWER WORKSPACE
          </div>


          <h1>
            Research Review
          </h1>


          <p>
            Evaluate pending research
            papers and make publication
            decisions before they enter
            the public repository.
          </p>

        </div>


        <Button
          loading={
            refreshing
          }

          onClick={() =>
            fetchPapers(
              true
            )
          }
        >
          Refresh
        </Button>

      </section>


      {/* =====================================
          ERROR
      ====================================== */}

      {error && (

        <Alert
          type="error"

          showIcon

          className=
            "ss-review-alert"

          message=
            "Unable to load review workspace"

          description={
            error
          }

          action={

            <Button
              size="small"

              onClick={() =>
                fetchPapers()
              }
            >
              Retry
            </Button>
          }
        />

      )}


      {!error && (

        <>

          {/* =================================
              STATS
          ================================== */}

          <section
            className=
              "ss-review-stats"
          >

            <button
              type="button"

              className={
                statusFilter ===
                  "ALL"

                  ? "ss-review-stat active"

                  : "ss-review-stat"
              }

              onClick={() =>
                setStatusFilter(
                  "ALL"
                )
              }
            >

              <span>
                Review Queue
              </span>


              <strong>
                {
                  stats.total
                }
              </strong>


              <p>
                Papers requiring action
              </p>

            </button>


            <button
              type="button"

              className={
                statusFilter ===
                  "PENDING"

                  ? "ss-review-stat active"

                  : "ss-review-stat"
              }

              onClick={() =>
                setStatusFilter(
                  "PENDING"
                )
              }
            >

              <span>
                Pending
              </span>


              <strong>
                {
                  stats.pending
                }
              </strong>


              <p>
                Awaiting review
              </p>

            </button>


            <button
              type="button"

              className={
                statusFilter ===
                  "FLAGGED"

                  ? "ss-review-stat warning active"

                  : "ss-review-stat warning"
              }

              onClick={() =>
                setStatusFilter(
                  "FLAGGED"
                )
              }
            >

              <span>
                Flagged
              </span>


              <strong>
                {
                  stats.flagged
                }
              </strong>


              <p>
                Requires attention
              </p>

            </button>


            <div
              className=
                "ss-review-role-card"
            >

              <span>
                REVIEW MODE
              </span>


              <strong>
                Reviewer
              </strong>


              <p>
                Approve, reject or flag
                submissions
              </p>

            </div>

          </section>


          {/* =================================
              TOOLBAR
          ================================== */}

          <section
            className=
              "ss-review-toolbar"
          >

            <Input
              allowClear

              placeholder=
                "Search title, author, keyword or category..."

              value={
                searchText
              }

              onChange={
                (event) =>
                  setSearchText(
                    event.target.value
                  )
              }
            />


            <Select
              value={
                statusFilter
              }

              onChange={
                setStatusFilter
              }

              options={[
                {
                  value: "ALL",
                  label:
                    "All Review Papers",
                },

                {
                  value: "PENDING",
                  label:
                    "Pending",
                },

                {
                  value: "FLAGGED",
                  label:
                    "Flagged",
                },
              ]}
            />

          </section>


          {/* =================================
              EMPTY
          ================================== */}

          {filteredPapers.length ===
            0 ? (

            <section
              className=
                "ss-review-empty"
            >

              <Empty
                description=
                  "No papers currently match this review queue."
              />

            </section>

          ) : (

            /* ===============================
               REVIEW LIST
            ================================ */

            <section
              className=
                "ss-review-list"
            >

              {filteredPapers.map(
                (paper) => {

                  const keywords =
                    getKeywords(
                      paper.keywords
                    );


                  return (

                    <article
                      key={
                        paper.id
                      }

                      className=
                        "ss-review-paper-card"
                    >

                      {/* =====================
                          MAIN CONTENT
                      ====================== */}

                      <div
                        className=
                          "ss-review-paper-main"
                      >

                        <div
                          className=
                            "ss-review-paper-meta"
                        >

                          <Tag
                            color={
                              paper.status ===
                                "FLAGGED"

                                ? "volcano"

                                : "orange"
                            }
                          >
                            {
                              paper.status ===
                                "FLAGGED"

                                ? "FLAGGED"

                                : "PENDING REVIEW"
                            }
                          </Tag>


                          <span>
                            {
                              getCategoryName(
                                paper
                              )
                            }
                          </span>


                          <span>
                            •
                          </span>


                          <span>
                            {
                              paper.publicationYear ||
                              "Year N/A"
                            }
                          </span>

                        </div>


                        <h2>
                          {
                            paper.title ||
                            "Untitled Research Paper"
                          }
                        </h2>


                        <div
                          className=
                            "ss-review-author"
                        >

                          <span>
                            Author
                          </span>


                          <strong>
                            {
                              getAuthorName(
                                paper
                              )
                            }
                          </strong>


                          <span>
                            •
                          </span>


                          <span>
                            Submitted{" "}

                            {
                              formatDate(
                                paper.uploadDate
                              )
                            }
                          </span>

                        </div>


                        <p
                          className=
                            "ss-review-abstract"
                        >

                          {
                            paper.abstractText

                              ? (
                                  paper.abstractText
                                    .length >
                                  260

                                    ? `${paper.abstractText.substring(
                                        0,
                                        260
                                      )}...`

                                    : paper.abstractText
                                )

                              : "No abstract available for this submission."
                          }

                        </p>


                        {keywords.length >
                          0 && (

                          <div
                            className=
                              "ss-review-keywords"
                          >

                            {keywords
                              .slice(
                                0,
                                5
                              )
                              .map(
                                (
                                  keyword,
                                  index
                                ) => (

                                  <span
                                    key={
                                      `${paper.id}-${index}`
                                    }
                                  >
                                    {
                                      keyword
                                    }
                                  </span>

                                )
                              )}

                          </div>

                        )}


                        {paper.status ===
                          "FLAGGED" && (

                          <div
                            className=
                              "ss-review-flag-info"
                          >

                            <strong>
                              Flagged submission
                            </strong>


                            <p>
                              {
                                paper.flagReason ||
                                "No flag reason was provided."
                              }
                            </p>

                          </div>

                        )}

                      </div>


                      {/* =====================
                          SIDE
                      ====================== */}

                      <aside
                        className=
                          "ss-review-paper-actions"
                      >

                        <div
                          className=
                            "ss-review-paper-id"
                        >
                          PAPER #
                          {paper.id}
                        </div>


                        <Button
                          onClick={() =>
                            navigate(
                              `/papers/${paper.id}`
                            )
                          }
                        >
                          Review Details
                        </Button>


                        <Button
                          onClick={() =>
                            openPdf(
                              paper
                            )
                          }
                        >
                          Open PDF
                        </Button>


                        <div
                          className=
                            "ss-review-decision-buttons"
                        >

                          <Button
                            className=
                              "ss-review-approve-btn"

                            onClick={() =>
                              openReview(
                                paper,
                                "APPROVED"
                              )
                            }
                          >
                            Approve
                          </Button>


                          <Button
                            danger

                            onClick={() =>
                              openReview(
                                paper,
                                "REJECTED"
                              )
                            }
                          >
                            Reject
                          </Button>

                        </div>


                        {paper.status !==
                          "FLAGGED" && (

                          <Button
                            className=
                              "ss-review-flag-btn"

                            onClick={() =>
                              openFlag(
                                paper
                              )
                            }
                          >
                            Flag Paper
                          </Button>

                        )}

                      </aside>

                    </article>

                  );
                }
              )}

            </section>

          )}

        </>

      )}


      {/* =====================================
          REVIEW DECISION MODAL
      ====================================== */}

      <Modal
        open={
          reviewModalOpen
        }

        title={
          decision ===
            "APPROVED"

            ? "Approve Research Paper"

            : "Reject Research Paper"
        }

        okText={
          decision ===
            "APPROVED"

            ? "Approve Paper"

            : "Reject Paper"
        }

        okButtonProps={{
          danger:
            decision ===
            "REJECTED",

          className:
            decision ===
              "APPROVED"

              ? "ss-modal-approve-button"

              : "",
        }}

        confirmLoading={
          actionLoading
        }

        onOk={
          submitReview
        }

        onCancel={() => {

          if (
            !actionLoading
          ) {

            setReviewModalOpen(
              false
            );

            setSelectedPaper(
              null
            );

            setReviewComment(
              ""
            );
          }
        }}
      >

        {selectedPaper && (

          <div
            className=
              "ss-review-modal"
          >

            <div
              className=
                "ss-review-modal-paper"
            >

              <span>
                RESEARCH PAPER
              </span>


              <strong>
                {
                  selectedPaper.title
                }
              </strong>


              <p>
                By{" "}

                {
                  getAuthorName(
                    selectedPaper
                  )
                }
              </p>

            </div>


            {decision ===
              "APPROVED" ? (

              <Alert
                type="success"

                showIcon

                message=
                  "Approve this publication?"

                description=
                  "Once approved, the paper can become available in the public research repository."
              />

            ) : (

              <Alert
                type="warning"

                showIcon

                message=
                  "Reject this submission?"

                description=
                  "Provide clear feedback so the author understands why the paper was rejected."
              />

            )}


            <div
              className=
                "ss-review-comment-field"
            >

              <label>
                {
                  decision ===
                    "REJECTED"

                    ? "Reviewer Feedback *"

                    : "Reviewer Comment"
                }
              </label>


              <TextArea
                rows={4}

                maxLength={1000}

                showCount

                placeholder={
                  decision ===
                    "REJECTED"

                    ? "Explain what needs to be corrected or improved..."

                    : "Optional comment about the accepted paper..."
                }

                value={
                  reviewComment
                }

                onChange={
                  (event) =>
                    setReviewComment(
                      event.target.value
                    )
                }
              />

            </div>

          </div>

        )}

      </Modal>


      {/* =====================================
          FLAG MODAL
      ====================================== */}

      <Modal
        open={
          flagModalOpen
        }

        title=
          "Flag Research Paper"

        okText=
          "Flag Paper"

        okButtonProps={{
          danger: true,
        }}

        confirmLoading={
          actionLoading
        }

        onOk={
          submitFlag
        }

        onCancel={() => {

          if (
            !actionLoading
          ) {

            setFlagModalOpen(
              false
            );

            setSelectedPaper(
              null
            );

            setFlagReason(
              ""
            );
          }
        }}
      >

        <div
          className=
            "ss-review-modal"
        >

          {selectedPaper && (

            <div
              className=
                "ss-review-modal-paper"
            >

              <span>
                RESEARCH PAPER
              </span>


              <strong>
                {
                  selectedPaper.title
                }
              </strong>

            </div>

          )}


          <Alert
            type="warning"

            showIcon

            message=
              "Flag for additional attention"

            description=
              "Use this when a submission requires further checking before a final review decision."
          />


          <div
            className=
              "ss-review-comment-field"
          >

            <label>
              Flag Reason *
            </label>


            <TextArea
              rows={4}

              maxLength={500}

              showCount

              placeholder=
                "Explain why this research paper requires attention..."

              value={
                flagReason
              }

              onChange={
                (event) =>
                  setFlagReason(
                    event.target.value
                  )
              }
            />

          </div>

        </div>

      </Modal>

    </div>
  );
};


export default ReviewDashboard;