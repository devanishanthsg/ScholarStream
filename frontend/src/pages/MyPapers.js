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
  Spin,
  Tag,
} from "antd";

import {
  useNavigate,
} from "react-router-dom";

import {
  useSelector,
} from "react-redux";

import "../styles/scholarstream.css";


const API_BASE =
  "http://localhost:8080";


const MyPapers = () => {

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
    activeStatus,
    setActiveStatus,
  ] = useState("ALL");


  const [
    searchText,
    setSearchText,
  ] = useState("");


  const [
    selectedPaper,
    setSelectedPaper,
  ] = useState(null);


  const [
    detailsOpen,
    setDetailsOpen,
  ] = useState(false);


  // ==========================================
  // FETCH MY PAPERS
  // ==========================================

  const fetchMyPapers =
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
            `${API_BASE}/api/papers/my`,
            {
              method: "GET",

              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );


        if (
          response.status === 401
        ) {

          throw new Error(
            "Your login session has expired. Please login again."
          );
        }


        if (
          response.status === 403
        ) {

          throw new Error(
            "Only Author accounts can access submitted papers."
          );
        }


        if (!response.ok) {

          throw new Error(
            `Unable to load your papers. Status: ${response.status}`
          );
        }


        const data =
          await response.json();


        if (
          Array.isArray(data)
        ) {

          setPapers(data);

        } else if (
          Array.isArray(
            data?.content
          )
        ) {

          setPapers(
            data.content
          );

        } else {

          setPapers([]);
        }


      } catch (err) {

        console.error(
          "My papers error:",
          err
        );


        setError(
          err.message ||
          "Unable to load your research papers."
        );


        setPapers([]);


      } finally {

        setLoading(false);
        setRefreshing(false);
      }
    };


  useEffect(() => {

    fetchMyPapers();

    // eslint-disable-next-line
  }, []);


  // ==========================================
  // HELPERS
  // ==========================================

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


  const getStatusColor =
    (status) => {

      switch (status) {

        case "APPROVED":
          return "green";

        case "PENDING":
          return "orange";

        case "REJECTED":
          return "red";

        case "FLAGGED":
          return "volcano";

        default:
          return "default";
      }
    };


  const getStatusText =
    (status) => {

      switch (status) {

        case "APPROVED":
          return "Approved";

        case "PENDING":
          return "Pending Review";

        case "REJECTED":
          return "Rejected";

        case "FLAGGED":
          return "Flagged";

        default:
          return status || "Unknown";
      }
    };


  const isEditable =
    (status) => {

      return (
        status === "PENDING" ||
        status === "REJECTED" ||
        status === "FLAGGED"
      );
    };


  // ==========================================
  // COUNTS
  // ==========================================

  const counts =
    useMemo(() => {

      return {

        ALL:
          papers.length,

        PENDING:
          papers.filter(
            (paper) =>
              paper.status ===
              "PENDING"
          ).length,

        APPROVED:
          papers.filter(
            (paper) =>
              paper.status ===
              "APPROVED"
          ).length,

        REJECTED:
          papers.filter(
            (paper) =>
              paper.status ===
              "REJECTED"
          ).length,

        FLAGGED:
          papers.filter(
            (paper) =>
              paper.status ===
              "FLAGGED"
          ).length,
      };

    }, [papers]);


  const attentionCount =
    counts.REJECTED +
    counts.FLAGGED;


  // ==========================================
  // FILTERED PAPERS
  // ==========================================

  const filteredPapers =
    useMemo(() => {

      const query =
        searchText
          .trim()
          .toLowerCase();


      return [...papers]
        .filter(
          (paper) => {

            const statusMatch =
              activeStatus ===
                "ALL" ||
              paper.status ===
                activeStatus;


            const searchable =
              [
                paper.title,
                paper.abstractText,
                paper.keywords,
                paper.journal,
                getCategoryName(
                  paper
                ),
              ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();


            const searchMatch =
              !query ||
              searchable.includes(
                query
              );


            return (
              statusMatch &&
              searchMatch
            );
          }
        )
        .sort(
          (a, b) =>
            new Date(
              b.uploadDate || 0
            ) -
            new Date(
              a.uploadDate || 0
            )
        );

    }, [
      papers,
      activeStatus,
      searchText,
    ]);


  // ==========================================
  // DETAILS
  // ==========================================

  const openDetails =
    (paper) => {

      setSelectedPaper(
        paper
      );

      setDetailsOpen(
        true
      );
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
          Loading your research papers...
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
        "ss-my-papers-page"
    >

      {/* =====================================
          HEADER
      ====================================== */}

      <section
        className=
          "ss-my-papers-header"
      >

        <div>

          <div
            className=
              "ss-section-label"
          >
            AUTHOR WORKSPACE
          </div>


          <h1>
            My Papers
          </h1>


          <p>
            Track your research
            submissions, review status
            and published work from one
            place.
          </p>

        </div>


        <div
          className=
            "ss-my-papers-header-actions"
        >

          <Button
            loading={
              refreshing
            }

            onClick={() =>
              fetchMyPapers(
                true
              )
            }
          >
            Refresh
          </Button>


          <Button
            type="primary"

            onClick={() =>
              navigate(
                "/upload"
              )
            }
          >
            Upload Paper
          </Button>

        </div>

      </section>


      {/* =====================================
          ERROR
      ====================================== */}

      {error && (

        <Alert
          type="error"

          showIcon

          className=
            "ss-my-papers-alert"

          message=
            "Unable to load papers"

          description={
            error
          }

          action={

            <Button
              size="small"

              onClick={() =>
                fetchMyPapers()
              }
            >
              Retry
            </Button>
          }
        />

      )}


      {/* =====================================
          STATISTICS
      ====================================== */}

      {!error && (

        <section
          className=
            "ss-my-paper-stats"
        >

          <button
            type="button"

            className={
              activeStatus ===
                "ALL"
                ? "ss-paper-stat-card active"
                : "ss-paper-stat-card"
            }

            onClick={() =>
              setActiveStatus(
                "ALL"
              )
            }
          >

            <span>
              Total Papers
            </span>

            <strong>
              {counts.ALL}
            </strong>

            <p>
              All research submissions
            </p>

          </button>


          <button
            type="button"

            className={
              activeStatus ===
                "PENDING"
                ? "ss-paper-stat-card active"
                : "ss-paper-stat-card"
            }

            onClick={() =>
              setActiveStatus(
                "PENDING"
              )
            }
          >

            <span>
              Pending
            </span>

            <strong>
              {counts.PENDING}
            </strong>

            <p>
              Awaiting reviewer decision
            </p>

          </button>


          <button
            type="button"

            className={
              activeStatus ===
                "APPROVED"
                ? "ss-paper-stat-card active"
                : "ss-paper-stat-card"
            }

            onClick={() =>
              setActiveStatus(
                "APPROVED"
              )
            }
          >

            <span>
              Published
            </span>

            <strong>
              {counts.APPROVED}
            </strong>

            <p>
              Approved publications
            </p>

          </button>


          <button
            type="button"

            className={
              (
                activeStatus ===
                  "REJECTED" ||
                activeStatus ===
                  "FLAGGED"
              )
                ? "ss-paper-stat-card attention active"
                : "ss-paper-stat-card attention"
            }

            onClick={() => {

              if (
                counts.FLAGGED > 0
              ) {

                setActiveStatus(
                  "FLAGGED"
                );

              } else {

                setActiveStatus(
                  "REJECTED"
                );
              }
            }}
          >

            <span>
              Needs Attention
            </span>

            <strong>
              {
                attentionCount
              }
            </strong>

            <p>
              Rejected or flagged
            </p>

          </button>

        </section>

      )}


      {/* =====================================
          FILTER AREA
      ====================================== */}

      {!error && (

        <section
          className=
            "ss-my-paper-toolbar"
        >

          <div
            className=
              "ss-my-paper-tabs"
          >

            {[
              {
                value:
                  "ALL",

                label:
                  "All",

                count:
                  counts.ALL,
              },

              {
                value:
                  "PENDING",

                label:
                  "Pending",

                count:
                  counts.PENDING,
              },

              {
                value:
                  "APPROVED",

                label:
                  "Approved",

                count:
                  counts.APPROVED,
              },

              {
                value:
                  "REJECTED",

                label:
                  "Rejected",

                count:
                  counts.REJECTED,
              },

              {
                value:
                  "FLAGGED",

                label:
                  "Flagged",

                count:
                  counts.FLAGGED,
              },
            ].map(
              (item) => (

                <button
                  type="button"

                  key={
                    item.value
                  }

                  className={
                    activeStatus ===
                      item.value
                      ? "active"
                      : ""
                  }

                  onClick={() =>
                    setActiveStatus(
                      item.value
                    )
                  }
                >

                  {item.label}

                  <span>
                    {
                      item.count
                    }
                  </span>

                </button>

              )
            )}

          </div>


          <Input
            allowClear

            placeholder=
              "Search your papers..."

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

        </section>

      )}


      {/* =====================================
          EMPTY
      ====================================== */}

      {!error &&
        filteredPapers.length ===
          0 && (

        <section
          className=
            "ss-my-paper-empty"
        >

          <Empty
            description={
              papers.length === 0

                ? "You have not submitted any research papers yet."

                : "No papers match the selected filter."
            }
          >

            {papers.length ===
              0 ? (

              <Button
                type="primary"

                onClick={() =>
                  navigate(
                    "/upload"
                  )
                }
              >
                Submit Your First Paper
              </Button>

            ) : (

              <Button
                onClick={() => {

                  setActiveStatus(
                    "ALL"
                  );

                  setSearchText(
                    ""
                  );
                }}
              >
                Clear Filters
              </Button>

            )}

          </Empty>

        </section>

      )}


      {/* =====================================
          PAPER LIST
      ====================================== */}

      {!error &&
        filteredPapers.length >
          0 && (

        <section
          className=
            "ss-my-paper-list"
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
                    "ss-my-paper-card"
                >

                  <div
                    className=
                      "ss-my-paper-card-main"
                  >

                    {/* TOP META */}

                    <div
                      className=
                        "ss-my-paper-meta"
                    >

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


                    {/* TITLE */}

                    <h2>
                      {
                        paper.title ||
                        "Untitled Research Paper"
                      }
                    </h2>


                    {/* ABSTRACT */}

                    <p
                      className=
                        "ss-my-paper-abstract"
                    >

                      {
                        paper.abstractText

                          ? (
                              paper.abstractText
                                .length >
                              210

                                ? `${paper.abstractText.substring(
                                    0,
                                    210
                                  )}...`

                                : paper.abstractText
                            )

                          : "No abstract available."
                      }

                    </p>


                    {/* STATUS */}

                    <div
                      className=
                        "ss-my-paper-info-row"
                    >

                      <Tag
                        color={
                          getStatusColor(
                            paper.status
                          )
                        }
                      >
                        {
                          getStatusText(
                            paper.status
                          )
                        }
                      </Tag>


                      <span>
                        Version{" "}

                        {
                          paper.version ||
                          "1.0"
                        }
                      </span>


                      {paper.journal && (

                        <span>
                          {
                            paper.journal
                          }
                        </span>

                      )}

                    </div>


                    {/* KEYWORDS */}

                    {keywords.length >
                      0 && (

                      <div
                        className=
                          "ss-my-paper-keywords"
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
                                  `${paper.id}-${keyword}-${index}`
                                }
                              >
                                {keyword}
                              </span>

                            )
                          )}

                      </div>

                    )}


                    {/* ATTENTION */}

                    {paper.status ===
                      "REJECTED" && (

                      <div
                        className=
                          "ss-paper-feedback rejected"
                      >

                        <strong>
                          Reviewer decision:
                          Rejected
                        </strong>


                        <p>
                          {
                            paper.flagReason ||
                            "Review the paper information, make the required changes and submit an updated version."
                          }
                        </p>

                      </div>

                    )}


                    {paper.status ===
                      "FLAGGED" && (

                      <div
                        className=
                          "ss-paper-feedback flagged"
                      >

                        <strong>
                          This submission
                          requires attention
                        </strong>


                        <p>
                          {
                            paper.flagReason ||
                            "The reviewer flagged this paper for additional review."
                          }
                        </p>

                      </div>

                    )}

                  </div>


                  {/* =================================
                      SIDE AREA
                  ================================== */}

                  <aside
                    className=
                      "ss-my-paper-card-side"
                  >

                    <div
                      className=
                        "ss-paper-id"
                    >
                      PAPER #
                      {paper.id}
                    </div>


                    <Button
                      onClick={() =>
                        openDetails(
                          paper
                        )
                      }
                    >
                      Details
                    </Button>


                    {paper.status ===
                      "APPROVED" && (

                      <Button
                        type="primary"

                        onClick={() =>
                          navigate(
                            `/papers/${paper.id}`
                          )
                        }
                      >
                        View Publication
                      </Button>

                    )}


                    {isEditable(
                      paper.status
                    ) && (

                      <Button
                        type="primary"

                        onClick={() =>
                          navigate(
                            `/papers/${paper.id}/edit`
                          )
                        }
                      >
                        Edit Paper
                      </Button>

                    )}

                  </aside>

                </article>

              );
            }
          )}

        </section>

      )}


      {/* =====================================
          DETAILS MODAL
      ====================================== */}

      <Modal
        open={
          detailsOpen
        }

        title=
          "Paper Details"

        footer={null}

        width={680}

        onCancel={() => {

          setDetailsOpen(
            false
          );

          setSelectedPaper(
            null
          );
        }}
      >

        {selectedPaper && (

          <div
            className=
              "ss-paper-details-modal"
          >

            <div
              className=
                "ss-paper-details-modal-title"
            >

              <div>

                <span>
                  RESEARCH SUBMISSION
                </span>


                <h2>
                  {
                    selectedPaper.title
                  }
                </h2>

              </div>


              <Tag
                color={
                  getStatusColor(
                    selectedPaper.status
                  )
                }
              >
                {
                  getStatusText(
                    selectedPaper.status
                  )
                }
              </Tag>

            </div>


            <div
              className=
                "ss-modal-detail-grid"
            >

              <div>
                <span>
                  Paper ID
                </span>

                <strong>
                  #
                  {
                    selectedPaper.id
                  }
                </strong>
              </div>


              <div>
                <span>
                  Category
                </span>

                <strong>
                  {
                    getCategoryName(
                      selectedPaper
                    )
                  }
                </strong>
              </div>


              <div>
                <span>
                  Publication Year
                </span>

                <strong>
                  {
                    selectedPaper
                      .publicationYear ||
                    "Not specified"
                  }
                </strong>
              </div>


              <div>
                <span>
                  Version
                </span>

                <strong>
                  {
                    selectedPaper
                      .version ||
                    "1.0"
                  }
                </strong>
              </div>


              <div>
                <span>
                  Journal
                </span>

                <strong>
                  {
                    selectedPaper
                      .journal ||
                    "Not specified"
                  }
                </strong>
              </div>


              <div>
                <span>
                  Submitted
                </span>

                <strong>
                  {
                    formatDate(
                      selectedPaper
                        .uploadDate
                    )
                  }
                </strong>
              </div>

            </div>


            <div
              className=
                "ss-modal-abstract"
            >

              <span>
                Abstract
              </span>


              <p>
                {
                  selectedPaper
                    .abstractText ||
                  "No abstract available."
                }
              </p>

            </div>


            {selectedPaper
              .flagReason && (

              <Alert
                type={
                  selectedPaper
                    .status ===
                    "REJECTED"
                    ? "error"
                    : "warning"
                }

                showIcon

                message={
                  selectedPaper
                    .status ===
                    "REJECTED"
                    ? "Reviewer Feedback"
                    : "Flag Reason"
                }

                description={
                  selectedPaper
                    .flagReason
                }
              />

            )}


            <div
              className=
                "ss-modal-actions"
            >

              <Button
                onClick={() =>
                  setDetailsOpen(
                    false
                  )
                }
              >
                Close
              </Button>


              {selectedPaper
                .status ===
                "APPROVED" && (

                <Button
                  type="primary"

                  onClick={() => {

                    setDetailsOpen(
                      false
                    );

                    navigate(
                      `/papers/${selectedPaper.id}`
                    );
                  }}
                >
                  View Publication
                </Button>

              )}


              {isEditable(
                selectedPaper
                  .status
              ) && (

                <Button
                  type="primary"

                  onClick={() => {

                    setDetailsOpen(
                      false
                    );

                    navigate(
                      `/papers/${selectedPaper.id}/edit`
                    );
                  }}
                >
                  Edit Paper
                </Button>

              )}

            </div>

          </div>

        )}

      </Modal>

    </div>
  );
};


export default MyPapers;