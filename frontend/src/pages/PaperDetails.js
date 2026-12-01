import React, {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Alert,
  Avatar,
  Button,
  Card,
  Empty,
  Input,
  message,
  Spin,
  Tag,
} from "antd";

import {
  useNavigate,
  useParams,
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


const PaperDetails = () => {

  const {
    id,
  } = useParams();


  const navigate =
    useNavigate();


  const pdfRef =
    useRef(null);


  const authState =
    useSelector(
      (state) =>
        state?.auth
    ) || {};


  const reduxUser =
    authState.user || null;


  let storedUser = null;


  try {

    const value =
      localStorage.getItem(
        "user"
      );


    if (value) {

      storedUser =
        JSON.parse(value);
    }

  } catch (error) {

    console.error(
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


  const loggedIn =
    Boolean(
      authState.isLoggedIn ||
      token ||
      currentUser
    );


  const [
    paper,
    setPaper,
  ] = useState(null);


  const [
    comments,
    setComments,
  ] = useState([]);


  const [
    loading,
    setLoading,
  ] = useState(true);


  const [
    error,
    setError,
  ] = useState("");


  const [
    pdfUrl,
    setPdfUrl,
  ] = useState(null);


  const [
    pdfLoading,
    setPdfLoading,
  ] = useState(false);


  const [
    pdfUnavailable,
    setPdfUnavailable,
  ] = useState(false);


  const [
    downloadLoading,
    setDownloadLoading,
  ] = useState(false);


  const [
    bookmarkLoading,
    setBookmarkLoading,
  ] = useState(false);


  const [
    commentLoading,
    setCommentLoading,
  ] = useState(false);


  const [
    commentText,
    setCommentText,
  ] = useState("");


  const getRoles = () => {

    const roles = [];


    if (
      typeof currentUser?.role ===
      "string"
    ) {

      roles.push(
        currentUser.role
      );
    }


    if (
      Array.isArray(
        currentUser?.roles
      )
    ) {

      currentUser.roles.forEach(
        (role) => {

          if (
            typeof role ===
            "string"
          ) {

            roles.push(role);

          } else if (
            role?.authority
          ) {

            roles.push(
              role.authority
            );

          } else if (
            role?.name
          ) {

            roles.push(
              role.name
            );
          }
        }
      );
    }


    const storedRole =
      localStorage.getItem(
        "role"
      );


    if (storedRole) {

      roles.push(
        storedRole
      );
    }


    return roles;
  };


  const reviewAccess = () => {

    const roles =
      getRoles();


    return (
      roles.includes(
        "ROLE_REVIEWER"
      ) ||
      roles.includes(
        "ROLE_ADMIN"
      )
    );
  };


  const fetchPaper =
    async () => {

      setLoading(true);
      setError("");


      try {

        const endpoint =
          reviewAccess()

            ? `${API_BASE}/api/papers/review/${id}`

            : `${API_BASE}/api/papers/${id}`;


        const headers = {};


        if (token) {

          headers.Authorization =
            `Bearer ${token}`;
        }


        const response =
          await fetch(
            endpoint,
            {
              headers,
            }
          );


        if (
          response.status === 404
        ) {

          throw new Error(
            "Paper not found."
          );
        }


        if (
          response.status === 403
        ) {

          throw new Error(
            "You do not have permission to view this paper."
          );
        }


        if (!response.ok) {

          throw new Error(
            "Unable to load publication."
          );
        }


        const data =
          await response.json();


        setPaper(data);

      } catch (err) {

        console.error(err);

        setPaper(null);

        setError(
          err.message
        );

      } finally {

        setLoading(false);
      }
    };


  const getPdfEndpoint = () => {

    return reviewAccess()

      ? `${API_BASE}/api/papers/review/download/${id}`

      : `${API_BASE}/api/papers/download/${id}`;
  };


  const loadPdf =
    async () => {

      if (!paper) {
        return;
      }


      setPdfLoading(true);
      setPdfUnavailable(false);


      try {

        const headers = {};


        if (token) {

          headers.Authorization =
            `Bearer ${token}`;
        }


        const response =
          await fetch(
            getPdfEndpoint(),
            {
              headers,
            }
          );


        if (!response.ok) {

          throw new Error(
            "PDF unavailable."
          );
        }


        const contentType =
          response.headers.get(
            "content-type"
          ) || "";


        if (
          !contentType.includes(
            "application/pdf"
          )
        ) {

          throw new Error(
            "Server did not return a PDF."
          );
        }


        const blob =
          await response.blob();


        const url =
          window.URL
            .createObjectURL(
              blob
            );


        setPdfUrl(
          (previous) => {

            if (
              previous
            ) {

              window.URL
                .revokeObjectURL(
                  previous
                );
            }


            return url;
          }
        );

      } catch (err) {

        console.error(err);

        setPdfUnavailable(true);

        setPdfUrl(null);

      } finally {

        setPdfLoading(false);
      }
    };


  const fetchComments =
    async () => {

      if (
        paper?.status !==
        "APPROVED"
      ) {

        setComments([]);

        return;
      }


      try {

        const headers = {};


        if (token) {

          headers.Authorization =
            `Bearer ${token}`;
        }


        const response =
          await fetch(
            `${API_BASE}/api/comments/paper/${id}`,
            {
              headers,
            }
          );


        if (
          response.status === 404
        ) {

          setComments([]);

          return;
        }


        if (!response.ok) {

          throw new Error(
            "Comments could not be loaded."
          );
        }


        const data =
          await response.json();


        if (
          Array.isArray(data)
        ) {

          setComments(data);

        } else if (
          Array.isArray(
            data?.content
          )
        ) {

          setComments(
            data.content
          );

        } else {

          setComments([]);
        }

      } catch (err) {

        console.error(err);

        setComments([]);
      }
    };


  useEffect(() => {

    if (id) {

      fetchPaper();
    }

    // eslint-disable-next-line
  }, [
    id,
    currentUser?.role,
    currentUser?.token,
  ]);


  useEffect(() => {

    if (!paper?.id) {
      return;
    }


    if (
      paper.fileUrl
    ) {

      loadPdf();

    } else {

      setPdfUnavailable(true);
    }


    if (
      paper.status ===
      "APPROVED"
    ) {

      fetchComments();
    }

    // eslint-disable-next-line
  }, [
    paper?.id,
    paper?.status,
    paper?.fileUrl,
  ]);


  useEffect(() => {

    return () => {

      if (
        pdfUrl
      ) {

        window.URL
          .revokeObjectURL(
            pdfUrl
          );
      }
    };

  }, [pdfUrl]);


  const handleDownload =
    async () => {

      setDownloadLoading(true);


      try {

        const headers = {};


        if (token) {

          headers.Authorization =
            `Bearer ${token}`;
        }


        const response =
          await fetch(
            getPdfEndpoint(),
            {
              headers,
            }
          );


        if (!response.ok) {

          throw new Error(
            "Download failed."
          );
        }


        const blob =
          await response.blob();


        const url =
          window.URL
            .createObjectURL(
              blob
            );


        const link =
          document.createElement(
            "a"
          );


        link.href = url;

        link.download =
          `${paper?.title || "paper"}.pdf`;


        document.body
          .appendChild(link);


        link.click();


        document.body
          .removeChild(link);


        window.URL
          .revokeObjectURL(
            url
          );


        message.success(
          "PDF downloaded."
        );

      } catch (err) {

        console.error(err);

        message.error(
          "Failed to download PDF."
        );

      } finally {

        setDownloadLoading(false);
      }
    };


  const handleBookmark =
    async () => {

      if (
        !currentUser?.id
      ) {

        message.warning(
          "Please login first."
        );

        return;
      }


      setBookmarkLoading(true);


      try {

        const response =
          await fetch(
            `${API_BASE}/api/bookmarks/${id}?userId=${currentUser.id}`,
            {
              method: "POST",

              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );


        if (!response.ok) {

          throw new Error();
        }


        message.success(
          "Paper bookmarked."
        );

      } catch (err) {

        console.error(err);

        message.error(
          "Already bookmarked or bookmark failed."
        );

      } finally {

        setBookmarkLoading(false);
      }
    };


  const handleComment =
    async () => {

      if (
        !currentUser?.id ||
        !commentText.trim()
      ) {

        return;
      }


      setCommentLoading(true);


      try {

        const response =
          await fetch(
            `${API_BASE}/api/comments?userId=${currentUser.id}&paperId=${id}`,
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
                  content:
                    commentText.trim(),
                }),
            }
          );


        if (!response.ok) {

          throw new Error();
        }


        setCommentText("");


        await fetchComments();


        message.success(
          "Comment added."
        );

      } catch (err) {

        console.error(err);

        message.error(
          "Failed to add comment."
        );

      } finally {

        setCommentLoading(false);
      }
    };


  const getKeywords = () => {

    if (!paper?.keywords) {
      return [];
    }


    if (
      Array.isArray(
        paper.keywords
      )
    ) {

      return paper.keywords;
    }


    return String(
      paper.keywords
    )
      .split(",")
      .map(
        (keyword) =>
          keyword.trim()
      )
      .filter(Boolean);
  };


  const formatDate =
    (date) => {

      if (!date) {
        return "Not specified";
      }


      return new Date(date)
        .toLocaleDateString(
          "en-IN",
          {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }
        );
    };


  const statusColor =
    (status) => {

      if (
        status === "APPROVED"
      ) {
        return "green";
      }

      if (
        status === "PENDING"
      ) {
        return "orange";
      }

      if (
        status === "REJECTED"
      ) {
        return "red";
      }

      if (
        status === "FLAGGED"
      ) {
        return "volcano";
      }

      return "default";
    };


  const authorName =
    paper?.author?.fullName ||
    paper?.author?.username ||
    "Unknown Author";


  const categoryName =
    paper?.category?.name ||
    "Uncategorized";


  const publicationYear =
    paper?.publicationYear ||
    "Not specified";


  const citation =
    `${authorName}. (${publicationYear}). ${paper?.title || ""}${
      paper?.journal
        ? `. ${paper.journal}`
        : ""
    }. ScholarStream.`;


  const copyCitation =
    async () => {

      try {

        await navigator.clipboard
          .writeText(
            citation
          );


        message.success(
          "Citation copied."
        );

      } catch (err) {

        console.error(err);

        message.info(
          citation
        );
      }
    };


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
          Loading publication...
        </span>
      </div>
    );
  }


  if (!paper) {

    return (

      <div
        className=
          "ss-error-state"
      >

        <Alert
          type="error"

          showIcon

          message=
            "Unable to open publication"

          description={
            error ||
            "Paper not found."
          }

          action={

            <Button
              size="small"

              onClick={
                fetchPaper
              }
            >
              Try Again
            </Button>
          }
        />

      </div>
    );
  }


  return (

    <div
      className=
        "ss-details-page"
    >

      <div
        className=
          "ss-breadcrumb"
      >

        <button
          type="button"

          onClick={() =>
            navigate("/")
          }
        >
          Home
        </button>

        <span>
          /
        </span>

        <button
          type="button"

          onClick={() =>
            navigate(
              "/papers"
            )
          }
        >
          Papers
        </button>

        <span>
          /
        </span>

        <span>
          {paper.title}
        </span>

      </div>


      {paper.status ===
        "FLAGGED" && (

        <Alert
          type="warning"

          showIcon

          className=
            "ss-details-warning"

          message=
            "This paper has been flagged"

          description={
            paper.flagReason ||
            "No reason was provided."
          }
        />

      )}


      <section
        className=
          "ss-publication-hero"
      >

        <div
          className=
            "ss-publication-main"
        >

          <div>

            <div
              className=
                "ss-eyebrow"
            >
              SCHOLARSTREAM PUBLICATION
            </div>


            <h1>
              {paper.title}
            </h1>


            <div
              className=
                "ss-publication-author"
            >

              <Avatar>
                {
                  authorName
                    .charAt(0)
                    .toUpperCase()
                }
              </Avatar>


              <div>
                <span>
                  Research Author
                </span>

                <strong>
                  {authorName}
                </strong>
              </div>

            </div>

          </div>


          <div
            className=
              "ss-publication-actions"
          >

            <Tag
              color={
                statusColor(
                  paper.status
                )
              }
            >
              {
                paper.status
              }
            </Tag>


            <Button
              type="primary"

              disabled={
                pdfUnavailable
              }

              onClick={() =>
                pdfRef.current
                  ?.scrollIntoView({
                    behavior:
                      "smooth",
                  })
              }
            >
              View PDF
            </Button>


            <Button
              className=
                "ss-dark-outline-btn"

              disabled={
                pdfUnavailable
              }

              loading={
                downloadLoading
              }

              onClick={
                handleDownload
              }
            >
              Download PDF
            </Button>


            {loggedIn &&
              paper.status ===
                "APPROVED" && (

              <Button
                className=
                  "ss-dark-outline-btn"

                loading={
                  bookmarkLoading
                }

                onClick={
                  handleBookmark
                }
              >
                Bookmark
              </Button>

            )}

          </div>

        </div>


        <div
          className=
            "ss-publication-meta-bar"
        >

          <div>
            <span>
              Category
            </span>

            <strong>
              {categoryName}
            </strong>
          </div>


          <div>
            <span>
              Publication Year
            </span>

            <strong>
              {publicationYear}
            </strong>
          </div>


          <div>
            <span>
              Version
            </span>

            <strong>
              {
                paper.version ||
                "1.0"
              }
            </strong>
          </div>


          <div>
            <span>
              Uploaded
            </span>

            <strong>
              {
                formatDate(
                  paper.uploadDate
                )
              }
            </strong>
          </div>

        </div>

      </section>


      <div
        className=
          "ss-publication-layout"
      >

        <div>

          <Card
            className=
              "ss-section-card"
          >

            <div
              className=
                "ss-section-label"
            >
              PUBLICATION
            </div>


            <h2>
              Abstract
            </h2>


            <p
              className=
                "ss-abstract"
            >
              {
                paper.abstract ||
                paper.abstractText ||
                "No abstract available."
              }
            </p>


            <div
              className=
                "ss-keywords-section"
            >

              <h3>
                Keywords
              </h3>


              <div
                className=
                  "ss-paper-keywords"
              >

                {getKeywords().length ===
                  0 ? (

                  <span>
                    No keywords
                  </span>

                ) : (

                  getKeywords().map(
                    (
                      keyword,
                      index
                    ) => (

                      <Tag
                        key={
                          `${keyword}-${index}`
                        }
                      >
                        {keyword}
                      </Tag>

                    )
                  )

                )}

              </div>

            </div>

          </Card>


          <Card
            className=
              "ss-section-card"
          >

            <div
              className=
                "ss-section-label"
            >
              REFERENCE
            </div>


            <h2>
              Suggested Citation
            </h2>


            <div
              className=
                "ss-citation"
            >

              <p>
                {citation}
              </p>


              <Button
                onClick={
                  copyCitation
                }
              >
                Copy Citation
              </Button>

            </div>

          </Card>


          <div
            ref={pdfRef}
          >

            <Card
              className=
                "ss-section-card"
            >

              <div
                className=
                  "ss-pdf-heading"
              >

                <div>
                  <div
                    className=
                      "ss-section-label"
                  >
                    DOCUMENT
                  </div>

                  <h2>
                    PDF Preview
                  </h2>
                </div>


                <Button
                  type="primary"

                  disabled={
                    pdfUnavailable
                  }

                  loading={
                    downloadLoading
                  }

                  onClick={
                    handleDownload
                  }
                >
                  Download
                </Button>

              </div>


              {pdfLoading ? (

                <div
                  className=
                    "ss-pdf-state"
                >
                  <Spin
                    size="large"
                  />

                  <span>
                    Loading PDF...
                  </span>
                </div>

              ) : pdfUrl ? (

                <iframe
                  title=
                    "Research Paper PDF"

                  src={pdfUrl}

                  className=
                    "ss-pdf-frame"
                />

              ) : (

                <div
                  className=
                    "ss-pdf-state"
                >

                  <Empty
                    description=
                      "PDF preview unavailable"
                  />


                  <Button
                    onClick={
                      loadPdf
                    }
                  >
                    Retry
                  </Button>

                </div>

              )}

            </Card>

          </div>


          {paper.status ===
            "APPROVED" && (

            <Card
              className=
                "ss-section-card"
            >

              <div
                className=
                  "ss-comments-heading"
              >

                <div>
                  <div
                    className=
                      "ss-section-label"
                  >
                    COMMUNITY
                  </div>

                  <h2>
                    Discussion
                  </h2>
                </div>


                <span>
                  {
                    comments.length
                  }

                  {" "}

                  {
                    comments.length === 1
                      ? "comment"
                      : "comments"
                  }
                </span>

              </div>


              {loggedIn ? (

                <div
                  className=
                    "ss-comment-form"
                >

                  <TextArea
                    rows={4}

                    maxLength={1000}

                    placeholder=
                      "Share an academic observation about this research..."

                    value={
                      commentText
                    }

                    onChange={
                      (event) =>
                        setCommentText(
                          event.target.value
                        )
                    }
                  />


                  <div
                    className=
                      "ss-comment-actions"
                  >

                    <span>
                      {
                        commentText.length
                      }
                      /1000
                    </span>


                    <Button
                      type="primary"

                      loading={
                        commentLoading
                      }

                      disabled={
                        !commentText
                          .trim()
                      }

                      onClick={
                        handleComment
                      }
                    >
                      Post Comment
                    </Button>

                  </div>

                </div>

              ) : (

                <Alert
                  type="info"

                  showIcon

                  message=
                    "Login to join the discussion"

                  action={

                    <Button
                      size="small"

                      onClick={() =>
                        navigate(
                          "/login"
                        )
                      }
                    >
                      Login
                    </Button>
                  }
                />

              )}


              <div
                className=
                  "ss-comments-list"
              >

                {comments.length ===
                  0 ? (

                  <Empty
                    image={
                      Empty
                        .PRESENTED_IMAGE_SIMPLE
                    }

                    description=
                      "No comments yet"
                  />

                ) : (

                  comments.map(
                    (
                      comment,
                      index
                    ) => {

                      const name =
                        comment.user
                          ?.fullName ||
                        comment.user
                          ?.username ||
                        "Unknown User";


                      return (

                        <div
                          className=
                            "ss-comment"

                          key={
                            comment.id ||
                            index
                          }
                        >

                          <Avatar>
                            {
                              name
                                .charAt(0)
                                .toUpperCase()
                            }
                          </Avatar>


                          <div>

                            <div
                              className=
                                "ss-comment-meta"
                            >
                              <strong>
                                {name}
                              </strong>

                              <span>
                                {
                                  formatDate(
                                    comment.createdAt
                                  )
                                }
                              </span>
                            </div>


                            <p>
                              {
                                comment.content
                              }
                            </p>

                          </div>

                        </div>

                      );
                    }
                  )

                )}

              </div>

            </Card>

          )}

        </div>


        <aside
          className=
            "ss-publication-sidebar"
        >

          <Card
            className=
              "ss-sidebar-card"
          >

            <h3>
              Publication Information
            </h3>


            <div
              className=
                "ss-detail-row"
            >
              <span>
                Repository ID
              </span>

              <strong>
                #{paper.id}
              </strong>
            </div>


            <div
              className=
                "ss-detail-row"
            >
              <span>
                Author
              </span>

              <strong>
                {authorName}
              </strong>
            </div>


            <div
              className=
                "ss-detail-row"
            >
              <span>
                Category
              </span>

              <strong>
                {categoryName}
              </strong>
            </div>


            <div
              className=
                "ss-detail-row"
            >
              <span>
                Journal
              </span>

              <strong>
                {
                  paper.journal ||
                  "Not specified"
                }
              </strong>
            </div>


            <div
              className=
                "ss-detail-row"
            >
              <span>
                Version
              </span>

              <strong>
                {
                  paper.version ||
                  "1.0"
                }
              </strong>
            </div>


            <div
              className=
                "ss-detail-row"
            >
              <span>
                Status
              </span>

              <Tag
                color={
                  statusColor(
                    paper.status
                  )
                }
              >
                {
                  paper.status
                }
              </Tag>
            </div>

          </Card>


          <Card
            className=
              "ss-sidebar-card"
          >

            <h3>
              Document Status
            </h3>


            <div
              className=
                "ss-document-status"
            >

              <span
                className={
                  pdfUnavailable
                    ? "unavailable"
                    : "available"
                }
              />


              <div>
                <strong>
                  {
                    pdfUnavailable
                      ? "Document unavailable"
                      : "PDF available"
                  }
                </strong>

                <p>
                  {
                    pdfUnavailable
                      ? "The uploaded PDF could not be loaded."
                      : "The research document is ready to view."
                  }
                </p>
              </div>

            </div>

          </Card>

        </aside>

      </div>

    </div>
  );
};


export default PaperDetails;