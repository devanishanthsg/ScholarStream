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
  Table,
  Tag,
  message,
} from "antd";

import {
  useSelector,
} from "react-redux";

import "../styles/scholarstream.css";


const API_BASE =
  "http://localhost:8080";


const AdminDashboard = () => {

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
    users,
    setUsers,
  ] = useState([]);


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
    userSearch,
    setUserSearch,
  ] = useState("");


  const [
    roleFilter,
    setRoleFilter,
  ] = useState("ALL");


  const [
    paperSearch,
    setPaperSearch,
  ] = useState("");


  const [
    paperStatus,
    setPaperStatus,
  ] = useState("ALL");


  const [
    selectedPaper,
    setSelectedPaper,
  ] = useState(null);


  const [
    paperModalOpen,
    setPaperModalOpen,
  ] = useState(false);


  const [
    deletingUserId,
    setDeletingUserId,
  ] = useState(null);


  // ==========================================
  // AUTH HEADERS
  // ==========================================

  const getHeaders = () => ({

    "Content-Type":
      "application/json",

    Authorization:
      `Bearer ${token}`,
  });


  // ==========================================
  // LOAD DASHBOARD
  // ==========================================

  const loadDashboard =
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

        /*
         * If your backend uses a different
         * user-management URL, only change
         * USER_ENDPOINT below.
         */

        const USER_ENDPOINT =
          `${API_BASE}/api/admin/users`;


        const [
          usersResponse,
          papersResponse,
        ] =
          await Promise.all([

            fetch(
              USER_ENDPOINT,
              {
                method: "GET",
                headers:
                  getHeaders(),
              }
            ),

            fetch(
              `${API_BASE}/api/papers/all`,
              {
                method: "GET",
                headers:
                  getHeaders(),
              }
            ),

          ]);


        if (
          usersResponse.status ===
            401 ||
          papersResponse.status ===
            401
        ) {

          throw new Error(
            "Your administrator session has expired."
          );
        }


        if (
          usersResponse.status ===
            403 ||
          papersResponse.status ===
            403
        ) {

          throw new Error(
            "Administrator permission is required."
          );
        }


        // ======================================
        // USERS
        // ======================================

        if (
          usersResponse.ok
        ) {

          const userData =
            await usersResponse.json();


          if (
            Array.isArray(
              userData
            )
          ) {

            setUsers(
              userData
            );

          } else if (
            Array.isArray(
              userData?.content
            )
          ) {

            setUsers(
              userData.content
            );

          } else {

            setUsers([]);
          }

        } else {

          console.warn(
            "User endpoint returned:",
            usersResponse.status
          );

          setUsers([]);
        }


        // ======================================
        // PAPERS
        // ======================================

        if (
          papersResponse.ok
        ) {

          const paperData =
            await papersResponse.json();


          if (
            Array.isArray(
              paperData
            )
          ) {

            setPapers(
              paperData
            );

          } else if (
            Array.isArray(
              paperData?.content
            )
          ) {

            setPapers(
              paperData.content
            );

          } else {

            setPapers([]);
          }

        } else {

          throw new Error(
            "Unable to load paper statistics."
          );
        }


      } catch (err) {

        console.error(
          "Admin dashboard error:",
          err
        );


        setError(
          err.message ||
          "Unable to load administrator dashboard."
        );


      } finally {

        setLoading(false);
        setRefreshing(false);
      }
    };


  useEffect(() => {

    loadDashboard();

    // eslint-disable-next-line
  }, []);


  // ==========================================
  // HELPERS
  // ==========================================

  const getRole =
    (user) => {

      if (
        typeof user?.role ===
        "string"
      ) {

        return user.role;
      }


      if (
        Array.isArray(
          user?.roles
        ) &&
        user.roles.length > 0
      ) {

        const role =
          user.roles[0];


        if (
          typeof role ===
          "string"
        ) {

          return role;
        }


        return (
          role?.authority ||
          role?.name ||
          "ROLE_USER"
        );
      }


      return "ROLE_USER";
    };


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


  const getAuthorName =
    (paper) => {

      return (
        paper?.author?.fullName ||
        paper?.author?.username ||
        "Unknown Author"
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


  // ==========================================
  // STATISTICS
  // ==========================================

  const stats =
    useMemo(() => ({

      users:
        users.length,

      papers:
        papers.length,

      pending:
        papers.filter(
          (paper) =>
            paper.status ===
            "PENDING"
        ).length,

      approved:
        papers.filter(
          (paper) =>
            paper.status ===
            "APPROVED"
        ).length,

    }), [
      users,
      papers,
    ]);


  // ==========================================
  // USER FILTER
  // ==========================================

  const filteredUsers =
    useMemo(() => {

      const query =
        userSearch
          .trim()
          .toLowerCase();


      return users.filter(
        (user) => {

          const role =
            getRole(user);


          const matchesRole =
            roleFilter ===
              "ALL" ||
            role ===
              roleFilter;


          const text =
            [
              user.username,
              user.email,
              user.fullName,
              role,
            ]
              .filter(Boolean)
              .join(" ")
              .toLowerCase();


          return (
            matchesRole &&
            (
              !query ||
              text.includes(
                query
              )
            )
          );
        }
      );

    }, [
      users,
      userSearch,
      roleFilter,
    ]);


  // ==========================================
  // PAPER FILTER
  // ==========================================

  const filteredPapers =
    useMemo(() => {

      const query =
        paperSearch
          .trim()
          .toLowerCase();


      return papers.filter(
        (paper) => {

          const matchesStatus =
            paperStatus ===
              "ALL" ||
            paper.status ===
              paperStatus;


          const text =
            [
              paper.title,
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


          return (
            matchesStatus &&
            (
              !query ||
              text.includes(
                query
              )
            )
          );
        }
      );

    }, [
      papers,
      paperSearch,
      paperStatus,
    ]);


  // ==========================================
  // DELETE USER
  // ==========================================

  const confirmDeleteUser =
    (user) => {

      if (
        String(user.id) ===
        String(currentUser?.id)
      ) {

        message.warning(
          "You cannot delete your own administrator account."
        );

        return;
      }


      Modal.confirm({

        title:
          "Delete user account?",

        content:
          `This will remove the account "${user.username || user.email}". This action should only be used when necessary.`,

        okText:
          "Delete User",

        okType:
          "danger",

        cancelText:
          "Cancel",

        onOk:
          () =>
            deleteUser(
              user
            ),
      });
    };


  const deleteUser =
    async (user) => {

      setDeletingUserId(
        user.id
      );


      try {

        const response =
          await fetch(
            `${API_BASE}/api/admin/users/${user.id}`,
            {
              method:
                "DELETE",

              headers:
                getHeaders(),
            }
          );


        if (
          response.status ===
          403
        ) {

          throw new Error(
            "You do not have permission to delete this user."
          );
        }


        if (!response.ok) {

          throw new Error(
            "Unable to delete user account."
          );
        }


        setUsers(
          (previous) =>
            previous.filter(
              (item) =>
                item.id !==
                user.id
            )
        );


        message.success(
          "User account deleted."
        );


      } catch (err) {

        console.error(
          "Delete user error:",
          err
        );


        message.error(
          err.message ||
          "User deletion failed."
        );


      } finally {

        setDeletingUserId(
          null
        );
      }
    };


  // ==========================================
  // USER TABLE
  // ==========================================

  const userColumns = [

    {
      title:
        "User",

      key:
        "user",

      render:
        (_, user) => (

          <div
            className=
              "ss-admin-user-cell"
          >

            <div
              className=
                "ss-admin-user-avatar"
            >
              {
                (
                  user.username ||
                  user.email ||
                  "U"
                )
                  .charAt(0)
                  .toUpperCase()
              }
            </div>


            <div>

              <strong>
                {
                  user.username ||
                  "Unknown User"
                }
              </strong>


              <span>
                {
                  user.email ||
                  "No email"
                }
              </span>

            </div>

          </div>
        ),
    },


    {
      title:
        "Role",

      key:
        "role",

      width: 145,

      render:
        (_, user) => {

          const role =
            getRole(user);


          return (

            <Tag
              color={
                getRoleColor(
                  role
                )
              }
            >
              {
                getRoleName(
                  role
                )
              }
            </Tag>
          );
        },
    },


    {
      title:
        "ID",

      dataIndex:
        "id",

      width: 90,

      render:
        (id) => (
          <span
            className=
              "ss-admin-muted"
          >
            #{id}
          </span>
        ),
    },


    {
      title:
        "Action",

      key:
        "action",

      width: 120,

      render:
        (_, user) => {

          const isSelf =
            String(
              user.id
            ) ===
            String(
              currentUser?.id
            );


          return (

            <Button
              danger

              size="small"

              disabled={
                isSelf
              }

              loading={
                deletingUserId ===
                user.id
              }

              onClick={() =>
                confirmDeleteUser(
                  user
                )
              }
            >
              {
                isSelf
                  ? "Current User"
                  : "Delete"
              }
            </Button>
          );
        },
    },
  ];


  // ==========================================
  // PAPER TABLE
  // ==========================================

  const paperColumns = [

    {
      title:
        "Research Paper",

      key:
        "paper",

      render:
        (_, paper) => (

          <button
            type="button"

            className=
              "ss-admin-paper-title"

            onClick={() => {

              setSelectedPaper(
                paper
              );

              setPaperModalOpen(
                true
              );
            }}
          >
            <strong>
              {
                paper.title ||
                "Untitled Paper"
              }
            </strong>

            <span>
              {
                getAuthorName(
                  paper
                )
              }
            </span>
          </button>
        ),
    },


    {
      title:
        "Category",

      key:
        "category",

      width: 180,

      render:
        (_, paper) =>
          getCategoryName(
            paper
          ),
    },


    {
      title:
        "Status",

      dataIndex:
        "status",

      width: 130,

      render:
        (status) => (

          <Tag
            color={
              getStatusColor(
                status
              )
            }
          >
            {status}
          </Tag>
        ),
    },


    {
      title:
        "Uploaded",

      dataIndex:
        "uploadDate",

      width: 135,

      render:
        (date) =>
          formatDate(
            date
          ),
    },
  ];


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
          Loading administrator dashboard...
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
        "ss-admin-page"
    >

      {/* =====================================
          HEADER
      ====================================== */}

      <section
        className=
          "ss-admin-header"
      >

        <div>

          <div
            className=
              "ss-section-label"
          >
            ADMINISTRATION
          </div>


          <h1>
            Admin Dashboard
          </h1>


          <p>
            Manage ScholarStream users,
            monitor repository activity
            and review system-level
            publication information.
          </p>

        </div>


        <Button
          loading={
            refreshing
          }

          onClick={() =>
            loadDashboard(
              true
            )
          }
        >
          Refresh Dashboard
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
            "ss-admin-alert"

          message=
            "Dashboard warning"

          description={
            error
          }

          action={

            <Button
              size="small"

              onClick={() =>
                loadDashboard()
              }
            >
              Retry
            </Button>
          }
        />

      )}


      {/* =====================================
          STATS
      ====================================== */}

      <section
        className=
          "ss-admin-stats"
      >

        <div
          className=
            "ss-admin-stat"
        >

          <span>
            TOTAL USERS
          </span>

          <strong>
            {
              stats.users
            }
          </strong>

          <p>
            Registered accounts
          </p>

        </div>


        <div
          className=
            "ss-admin-stat"
        >

          <span>
            TOTAL PAPERS
          </span>

          <strong>
            {
              stats.papers
            }
          </strong>

          <p>
            Repository submissions
          </p>

        </div>


        <div
          className=
            "ss-admin-stat pending"
        >

          <span>
            PENDING REVIEW
          </span>

          <strong>
            {
              stats.pending
            }
          </strong>

          <p>
            Awaiting decision
          </p>

        </div>


        <div
          className=
            "ss-admin-stat approved"
        >

          <span>
            APPROVED
          </span>

          <strong>
            {
              stats.approved
            }
          </strong>

          <p>
            Published research
          </p>

        </div>

      </section>


      {/* =====================================
          USER MANAGEMENT
      ====================================== */}

      <section
        className=
          "ss-admin-section"
      >

        <div
          className=
            "ss-admin-section-header"
        >

          <div>

            <div
              className=
                "ss-section-label"
            >
              ACCOUNT MANAGEMENT
            </div>


            <h2>
              System Users
            </h2>


            <p>
              View registered accounts
              and remove accounts when
              necessary.
            </p>

          </div>


          <div
            className=
              "ss-admin-section-count"
          >
            {
              filteredUsers.length
            }{" "}
            users
          </div>

        </div>


        <div
          className=
            "ss-admin-toolbar"
        >

          <Input
            allowClear

            placeholder=
              "Search username or email..."

            value={
              userSearch
            }

            onChange={
              (event) =>
                setUserSearch(
                  event.target.value
                )
            }
          />


          <Select
            value={
              roleFilter
            }

            onChange={
              setRoleFilter
            }

            options={[
              {
                value:
                  "ALL",

                label:
                  "All Roles",
              },

              {
                value:
                  "ROLE_USER",

                label:
                  "User",
              },

              {
                value:
                  "ROLE_AUTHOR",

                label:
                  "Author",
              },

              {
                value:
                  "ROLE_REVIEWER",

                label:
                  "Reviewer",
              },

              {
                value:
                  "ROLE_ADMIN",

                label:
                  "Admin",
              },
            ]}
          />

        </div>


        {filteredUsers.length ===
          0 ? (

          <div
            className=
              "ss-admin-empty"
          >
            <Empty
              description=
                "No user accounts found."
            />
          </div>

        ) : (

          <Table
            rowKey="id"

            columns={
              userColumns
            }

            dataSource={
              filteredUsers
            }

            pagination={{
              pageSize: 6,
              showSizeChanger:
                false,
            }}

            className=
              "ss-admin-table"

            scroll={{
              x: 650,
            }}
          />

        )}

      </section>


      {/* =====================================
          PAPER OVERVIEW
      ====================================== */}

      <section
        className=
          "ss-admin-section"
      >

        <div
          className=
            "ss-admin-section-header"
        >

          <div>

            <div
              className=
                "ss-section-label"
            >
              REPOSITORY
            </div>


            <h2>
              Paper Overview
            </h2>


            <p>
              Monitor research
              submissions across the
              ScholarStream repository.
            </p>

          </div>


          <div
            className=
              "ss-admin-section-count"
          >
            {
              filteredPapers.length
            }{" "}
            papers
          </div>

        </div>


        <div
          className=
            "ss-admin-toolbar"
        >

          <Input
            allowClear

            placeholder=
              "Search paper, author or category..."

            value={
              paperSearch
            }

            onChange={
              (event) =>
                setPaperSearch(
                  event.target.value
                )
            }
          />


          <Select
            value={
              paperStatus
            }

            onChange={
              setPaperStatus
            }

            options={[
              {
                value:
                  "ALL",

                label:
                  "All Statuses",
              },

              {
                value:
                  "PENDING",

                label:
                  "Pending",
              },

              {
                value:
                  "APPROVED",

                label:
                  "Approved",
              },

              {
                value:
                  "REJECTED",

                label:
                  "Rejected",
              },

              {
                value:
                  "FLAGGED",

                label:
                  "Flagged",
              },
            ]}
          />

        </div>


        {filteredPapers.length ===
          0 ? (

          <div
            className=
              "ss-admin-empty"
          >
            <Empty
              description=
                "No papers found."
            />
          </div>

        ) : (

          <Table
            rowKey="id"

            columns={
              paperColumns
            }

            dataSource={
              filteredPapers
            }

            pagination={{
              pageSize: 6,
              showSizeChanger:
                false,
            }}

            className=
              "ss-admin-table"

            scroll={{
              x: 750,
            }}
          />

        )}

      </section>


      {/* =====================================
          PAPER DETAILS MODAL
      ====================================== */}

      <Modal
        open={
          paperModalOpen
        }

        footer={null}

        title=
          "Publication Information"

        width={650}

        onCancel={() => {

          setPaperModalOpen(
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
              "ss-admin-paper-modal"
          >

            <div
              className=
                "ss-admin-paper-modal-header"
            >

              <div>

                <span>
                  PAPER #
                  {
                    selectedPaper.id
                  }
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
                  selectedPaper.status
                }
              </Tag>

            </div>


            <div
              className=
                "ss-admin-paper-grid"
            >

              <div>
                <span>
                  Author
                </span>

                <strong>
                  {
                    getAuthorName(
                      selectedPaper
                    )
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
                    selectedPaper.publicationYear ||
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
                    selectedPaper.version ||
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
                    selectedPaper.journal ||
                    "Not specified"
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
                      selectedPaper.uploadDate
                    )
                  }
                </strong>
              </div>

            </div>


            <div
              className=
                "ss-admin-paper-abstract"
            >

              <span>
                Abstract
              </span>


              <p>
                {
                  selectedPaper.abstractText ||
                  "No abstract available."
                }
              </p>

            </div>


            {selectedPaper.flagReason && (

              <Alert
                type="warning"

                showIcon

                message=
                  "Flag Information"

                description={
                  selectedPaper.flagReason
                }
              />

            )}

          </div>

        )}

      </Modal>

    </div>
  );
};


export default AdminDashboard;