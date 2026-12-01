import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Alert,
  Avatar,
  Button,
  Empty,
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


const API_BASE =
  "http://localhost:8080";


const Profile = () => {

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
  // ROLE
  // ==========================================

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


    if (
      storedRole &&
      !roles.includes(
        storedRole
      )
    ) {

      roles.push(
        storedRole
      );
    }


    return roles;
  };


  const roles =
    getRoles();


  const isAuthor =
    roles.includes(
      "ROLE_AUTHOR"
    );


  const isReviewer =
    roles.includes(
      "ROLE_REVIEWER"
    );


  const isAdmin =
    roles.includes(
      "ROLE_ADMIN"
    );


  const primaryRole =
    isAdmin
      ? "ROLE_ADMIN"
      : isReviewer
      ? "ROLE_REVIEWER"
      : isAuthor
      ? "ROLE_AUTHOR"
      : "ROLE_USER";


  // ==========================================
  // STATE
  // ==========================================

  const [
    bookmarks,
    setBookmarks,
  ] = useState([]);


  const [
    publications,
    setPublications,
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
    removingBookmarkId,
    setRemovingBookmarkId,
  ] = useState(null);


  // ==========================================
  // HELPERS
  // ==========================================

  const getRoleName =
    (role) => {

      return String(
        role || "ROLE_USER"
      ).replace(
        "ROLE_",
        ""
      );
  };


  const getRoleColor =
    (role) => {

      switch (role) {

        case "ROLE_ADMIN":
          return "red";

        case "ROLE_REVIEWER":
          return "purple";

        case "ROLE_AUTHOR":
          return "blue";

        default:
          return "default";
      }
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


  const getCategoryName =
    (paper) => {

      return (
        paper?.category?.name ||
        paper?.category?.title ||
        "Uncategorized"
      );
    };


  const getPaperFromBookmark =
    (bookmark) => {

      return (
        bookmark?.paper ||
        bookmark?.researchPaper ||
        bookmark
      );
    };


  // ==========================================
  // LOAD PROFILE DATA
  // ==========================================

  const loadProfile =
    async () => {

      setLoading(true);
      setError("");


      try {

        if (
          !currentUser?.id
        ) {

          throw new Error(
            "User information is unavailable. Please login again."
          );
        }


        const headers = {
          Authorization:
            `Bearer ${token}`,
        };


        const requests = [

          fetch(
            `${API_BASE}/api/bookmarks?userId=${currentUser.id}`,
            {
              headers,
            }
          ),

        ];


        if (isAuthor) {

          requests.push(

            fetch(
              `${API_BASE}/api/papers/my`,
              {
                headers,
              }
            )

          );
        }


        const responses =
          await Promise.all(
            requests
          );


        const bookmarksResponse =
          responses[0];


        if (
          bookmarksResponse.status ===
          401
        ) {

          throw new Error(
            "Your login session has expired."
          );
        }


        // ======================================
        // BOOKMARKS
        // ======================================

        if (
          bookmarksResponse.ok
        ) {

          const bookmarkData =
            await bookmarksResponse
              .json();


          if (
            Array.isArray(
              bookmarkData
            )
          ) {

            setBookmarks(
              bookmarkData
            );

          } else if (
            Array.isArray(
              bookmarkData?.content
            )
          ) {

            setBookmarks(
              bookmarkData.content
            );

          } else {

            setBookmarks([]);
          }

        } else {

          setBookmarks([]);
        }


        // ======================================
        // AUTHOR PUBLICATIONS
        // ======================================

        if (
          isAuthor &&
          responses[1]
        ) {

          const papersResponse =
            responses[1];


          if (
            papersResponse.ok
          ) {

            const paperData =
              await papersResponse
                .json();


            const allAuthorPapers =
              Array.isArray(
                paperData
              )
                ? paperData
                : Array.isArray(
                    paperData?.content
                  )
                ? paperData.content
                : [];


            const approved =
              allAuthorPapers.filter(
                (paper) =>
                  paper.status ===
                  "APPROVED"
              );


            setPublications(
              approved
            );

          } else {

            setPublications([]);
          }
        }


      } catch (err) {

        console.error(
          "Profile loading error:",
          err
        );


        setError(
          err.message ||
          "Unable to load profile."
        );


      } finally {

        setLoading(false);
      }
    };


  useEffect(() => {

    loadProfile();

    // eslint-disable-next-line
  }, []);


  // ==========================================
  // REMOVE BOOKMARK
  // ==========================================

  const removeBookmark =
    async (bookmark) => {

      if (!bookmark?.id) {

        message.error(
          "Bookmark information is unavailable."
        );

        return;
      }


      setRemovingBookmarkId(
        bookmark.id
      );


      try {

        const response =
          await fetch(
            `${API_BASE}/api/bookmarks/${bookmark.id}`,
            {
              method:
                "DELETE",

              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );


        if (!response.ok) {

          throw new Error(
            "Unable to remove bookmark."
          );
        }


        setBookmarks(
          (previous) =>
            previous.filter(
              (item) =>
                item.id !==
                bookmark.id
            )
        );


        message.success(
          "Bookmark removed."
        );


      } catch (err) {

        console.error(
          "Remove bookmark error:",
          err
        );


        message.error(
          err.message ||
          "Unable to remove bookmark."
        );


      } finally {

        setRemovingBookmarkId(
          null
        );
      }
    };


  // ==========================================
  // WORKSPACE
  // ==========================================

  const workspaceAction =
    useMemo(() => {

      if (isAdmin) {

        return {
          title:
            "Administration",

          description:
            "Manage ScholarStream users and monitor repository activity.",

          button:
            "Open Admin Dashboard",

          path:
            "/admin",
        };
      }


      if (isReviewer) {

        return {
          title:
            "Reviewer Workspace",

          description:
            "Evaluate research submissions waiting for review.",

          button:
            "Open Review Workspace",

          path:
            "/reviewer",
        };
      }


      if (isAuthor) {

        return {
          title:
            "Author Workspace",

          description:
            "Manage your submissions and upload new research.",

          button:
            "Manage My Papers",

          path:
            "/my-papers",
        };
      }


      return {
        title:
          "Research Repository",

        description:
          "Explore approved academic publications.",

        button:
          "Browse Papers",

        path:
          "/papers",
      };

    }, [
      isAdmin,
      isReviewer,
      isAuthor,
    ]);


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
          Loading profile...
        </span>

      </div>
    );
  }


  // ==========================================
  // USER DISPLAY
  // ==========================================

  const displayName =
    currentUser?.fullName ||
    currentUser?.username ||
    "ScholarStream User";


  const username =
    currentUser?.username ||
    "Not available";


  const email =
    currentUser?.email ||
    "Not available";


  // ==========================================
  // UI
  // ==========================================

  return (

    <div
      className=
        "ss-profile-page"
    >

      {/* =====================================
          HEADER
      ====================================== */}

      <section
        className=
          "ss-profile-hero"
      >

        <div
          className=
            "ss-profile-identity"
        >

          <Avatar
            size={68}
          >
            {
              displayName
                .charAt(0)
                .toUpperCase()
            }
          </Avatar>


          <div>

            <div
              className=
                "ss-profile-kicker"
            >
              SCHOLARSTREAM ACCOUNT
            </div>


            <h1>
              {displayName}
            </h1>


            <p>
              @{username}
            </p>

          </div>

        </div>


        <Tag
          color={
            getRoleColor(
              primaryRole
            )
          }

          className=
            "ss-profile-role-tag"
        >
          {
            getRoleName(
              primaryRole
            )
          }
        </Tag>

      </section>


      {/* =====================================
          ERROR
      ====================================== */}

      {error && (

        <Alert
          type="warning"

          showIcon

          className=
            "ss-profile-alert"

          message=
            "Some profile information could not be loaded"

          description={
            error
          }

          action={

            <Button
              size="small"

              onClick={
                loadProfile
              }
            >
              Retry
            </Button>
          }
        />

      )}


      {/* =====================================
          MAIN GRID
      ====================================== */}

      <div
        className=
          "ss-profile-layout"
      >

        {/* ===================================
            MAIN
        ==================================== */}

        <main>

          {/* ===============================
              ACCOUNT INFORMATION
          ================================ */}

          <section
            className=
              "ss-profile-card"
          >

            <div
              className=
                "ss-profile-card-heading"
            >

              <div>

                <div
                  className=
                    "ss-section-label"
                >
                  ACCOUNT
                </div>


                <h2>
                  Basic Information
                </h2>

              </div>

            </div>


            <div
              className=
                "ss-profile-info-grid"
            >

              <div>

                <span>
                  Username
                </span>

                <strong>
                  {username}
                </strong>

              </div>


              <div>

                <span>
                  Email Address
                </span>

                <strong>
                  {email}
                </strong>

              </div>


              <div>

                <span>
                  Account ID
                </span>

                <strong>
                  {
                    currentUser?.id
                      ? `#${currentUser.id}`
                      : "Not available"
                  }
                </strong>

              </div>


              <div>

                <span>
                  Account Role
                </span>

                <Tag
                  color={
                    getRoleColor(
                      primaryRole
                    )
                  }
                >
                  {
                    getRoleName(
                      primaryRole
                    )
                  }
                </Tag>

              </div>

            </div>

          </section>


          {/* ===============================
              BOOKMARKS
          ================================ */}

          <section
            className=
              "ss-profile-card"
          >

            <div
              className=
                "ss-profile-card-heading"
            >

              <div>

                <div
                  className=
                    "ss-section-label"
                >
                  SAVED RESEARCH
                </div>


                <h2>
                  Bookmarked Papers
                </h2>


                <p>
                  Research papers you
                  saved for quick access.
                </p>

              </div>


              <span
                className=
                  "ss-profile-count"
              >
                {
                  bookmarks.length
                }
              </span>

            </div>


            {bookmarks.length ===
              0 ? (

              <div
                className=
                  "ss-profile-empty"
              >

                <Empty
                  image={
                    Empty
                      .PRESENTED_IMAGE_SIMPLE
                  }

                  description=
                    "You have not bookmarked any research papers."
                >

                  <Button
                    onClick={() =>
                      navigate(
                        "/papers"
                      )
                    }
                  >
                    Browse Research
                  </Button>

                </Empty>

              </div>

            ) : (

              <div
                className=
                  "ss-profile-paper-list"
              >

                {bookmarks.map(
                  (bookmark) => {

                    const paper =
                      getPaperFromBookmark(
                        bookmark
                      );


                    return (

                      <article
                        key={
                          bookmark.id ||
                          paper.id
                        }

                        className=
                          "ss-profile-paper-item"
                      >

                        <div>

                          <div
                            className=
                              "ss-profile-paper-meta"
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

                          </div>


                          <h3>
                            {
                              paper.title ||
                              "Untitled Research Paper"
                            }
                          </h3>


                          <p>
                            {
                              paper.abstractText
                                ? (
                                    paper.abstractText.length >
                                    145

                                      ? `${paper.abstractText.substring(
                                          0,
                                          145
                                        )}...`

                                      : paper.abstractText
                                  )
                                : "No abstract available."
                            }
                          </p>

                        </div>


                        <div
                          className=
                            "ss-profile-paper-actions"
                        >

                          <Button
                            type="primary"

                            disabled={
                              !paper.id
                            }

                            onClick={() =>
                              navigate(
                                `/papers/${paper.id}`
                              )
                            }
                          >
                            View
                          </Button>


                          <Button
                            danger

                            loading={
                              removingBookmarkId ===
                              bookmark.id
                            }

                            onClick={() =>
                              removeBookmark(
                                bookmark
                              )
                            }
                          >
                            Remove
                          </Button>

                        </div>

                      </article>

                    );
                  }
                )}

              </div>

            )}

          </section>


          {/* ===============================
              AUTHOR PUBLICATIONS
          ================================ */}

          {isAuthor && (

            <section
              className=
                "ss-profile-card"
            >

              <div
                className=
                  "ss-profile-card-heading"
              >

                <div>

                  <div
                    className=
                      "ss-section-label"
                  >
                    AUTHOR
                  </div>


                  <h2>
                    My Publications
                  </h2>


                  <p>
                    Approved research
                    currently published
                    in ScholarStream.
                  </p>

                </div>


                <span
                  className=
                    "ss-profile-count"
                >
                  {
                    publications.length
                  }
                </span>

              </div>


              {publications.length ===
                0 ? (

                <div
                  className=
                    "ss-profile-empty"
                >

                  <Empty
                    image={
                      Empty
                        .PRESENTED_IMAGE_SIMPLE
                    }

                    description=
                      "You do not have any approved publications yet."
                  >

                    <Button
                      type="primary"

                      onClick={() =>
                        navigate(
                          "/my-papers"
                        )
                      }
                    >
                      View My Papers
                    </Button>

                  </Empty>

                </div>

              ) : (

                <div
                  className=
                    "ss-profile-paper-list"
                >

                  {publications.map(
                    (paper) => (

                      <article
                        key={
                          paper.id
                        }

                        className=
                          "ss-profile-paper-item"
                      >

                        <div>

                          <div
                            className=
                              "ss-profile-paper-meta"
                          >

                            <Tag
                              color="green"
                            >
                              PUBLISHED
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
                                formatDate(
                                  paper.uploadDate
                                )
                              }
                            </span>

                          </div>


                          <h3>
                            {
                              paper.title
                            }
                          </h3>


                          <p>
                            {
                              paper.abstractText
                                ? (
                                    paper.abstractText.length >
                                    145

                                      ? `${paper.abstractText.substring(
                                          0,
                                          145
                                        )}...`

                                      : paper.abstractText
                                  )

                                : "No abstract available."
                            }
                          </p>

                        </div>


                        <div
                          className=
                            "ss-profile-paper-actions"
                        >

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

                        </div>

                      </article>

                    )
                  )}

                </div>

              )}

            </section>

          )}

        </main>


        {/* ===================================
            SIDEBAR
        ==================================== */}

        <aside
          className=
            "ss-profile-sidebar"
        >

          {/* WORKSPACE */}

          <section
            className=
              "ss-profile-side-card ss-profile-workspace-card"
          >

            <div
              className=
                "ss-profile-workspace-label"
            >
              YOUR WORKSPACE
            </div>


            <h3>
              {
                workspaceAction.title
              }
            </h3>


            <p>
              {
                workspaceAction.description
              }
            </p>


            <Button
              type="primary"

              block

              onClick={() =>
                navigate(
                  workspaceAction.path
                )
              }
            >
              {
                workspaceAction.button
              }
            </Button>

          </section>


          {/* ACCOUNT ACCESS */}

          <section
            className=
              "ss-profile-side-card"
          >

            <h3>
              Account Access
            </h3>


            <div
              className=
                "ss-profile-access-row"
            >

              <span>
                Browse Research
              </span>

              <strong>
                ✓
              </strong>

            </div>


            <div
              className=
                "ss-profile-access-row"
            >

              <span>
                Bookmark Papers
              </span>

              <strong>
                ✓
              </strong>

            </div>


            {isAuthor && (

              <>
                <div
                  className=
                    "ss-profile-access-row"
                >
                  <span>
                    Upload Papers
                  </span>

                  <strong>
                    ✓
                  </strong>
                </div>


                <div
                  className=
                    "ss-profile-access-row"
                >
                  <span>
                    Manage Papers
                  </span>

                  <strong>
                    ✓
                  </strong>
                </div>
              </>

            )}


            {isReviewer && (

              <div
                className=
                  "ss-profile-access-row"
              >
                <span>
                  Review Papers
                </span>

                <strong>
                  ✓
                </strong>
              </div>

            )}


            {isAdmin && (

              <div
                className=
                  "ss-profile-access-row"
              >
                <span>
                  System Administration
                </span>

                <strong>
                  ✓
                </strong>
              </div>

            )}

          </section>


          {/* SAVED COUNT */}

          <section
            className=
              "ss-profile-side-card"
          >

            <h3>
              Research Activity
            </h3>


            <div
              className=
                "ss-profile-activity"
            >

              <div>
                <strong>
                  {
                    bookmarks.length
                  }
                </strong>

                <span>
                  Bookmarks
                </span>
              </div>


              {isAuthor && (

                <div>
                  <strong>
                    {
                      publications.length
                    }
                  </strong>

                  <span>
                    Publications
                  </span>
                </div>

              )}

            </div>

          </section>

        </aside>

      </div>

    </div>
  );
};


export default Profile;