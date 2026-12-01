import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Alert,
  Button,
  Form,
  Input,
  InputNumber,
  Select,
  Spin,
  Tag,
  message,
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


const EditPaper = () => {

  const {
    id,
  } = useParams();


  const navigate =
    useNavigate();


  const [
    form,
  ] = Form.useForm();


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
      "Stored user parse error:",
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
    paper,
    setPaper,
  ] = useState(null);


  const [
    categories,
    setCategories,
  ] = useState([]);


  const [
    loading,
    setLoading,
  ] = useState(true);


  const [
    saving,
    setSaving,
  ] = useState(false);


  const [
    error,
    setError,
  ] = useState("");


  const [
    formValues,
    setFormValues,
  ] = useState({});


  // ==========================================
  // HELPERS
  // ==========================================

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


  const isEditable =
    (status) => {

      return (
        status === "PENDING" ||
        status === "REJECTED" ||
        status === "FLAGGED"
      );
    };


  const getCategoryName =
    (category) => {

      if (
        typeof category ===
        "string"
      ) {

        return category;
      }


      return (
        category?.name ||
        category?.title ||
        "Uncategorized"
      );
    };


  // ==========================================
  // LOAD PAPER + CATEGORIES
  // ==========================================

  const loadData =
    async () => {

      setLoading(true);
      setError("");


      try {

        const headers = {
          Authorization:
            `Bearer ${token}`,
        };


        const [
          papersResponse,
          categoriesResponse,
        ] =
          await Promise.all([

            fetch(
              `${API_BASE}/api/papers/my`,
              {
                method: "GET",
                headers,
              }
            ),

            fetch(
              `${API_BASE}/api/papers/category/all`,
              {
                method: "GET",
                headers,
              }
            ),

          ]);


        if (
          papersResponse.status ===
          401
        ) {

          throw new Error(
            "Your login session has expired. Please login again."
          );
        }


        if (
          papersResponse.status ===
          403
        ) {

          throw new Error(
            "You do not have permission to edit this paper."
          );
        }


        if (
          !papersResponse.ok
        ) {

          throw new Error(
            "Unable to load your research papers."
          );
        }


        const papersData =
          await papersResponse.json();


        const myPapers =
          Array.isArray(
            papersData
          )

            ? papersData

            : (
                Array.isArray(
                  papersData?.content
                )
                  ? papersData.content
                  : []
              );


        const selectedPaper =
          myPapers.find(
            (item) =>
              String(item.id) ===
              String(id)
          );


        if (!selectedPaper) {

          throw new Error(
            "Paper not found in your submissions."
          );
        }


        setPaper(
          selectedPaper
        );


        const initialValues = {

          title:
            selectedPaper.title ||
            "",

          abstractText:
            selectedPaper.abstractText ||
            selectedPaper.abstract ||
            "",

          categoryId:
            selectedPaper.category?.id ||
            null,

          keywords:
            Array.isArray(
              selectedPaper.keywords
            )
              ? selectedPaper.keywords.join(
                  ", "
                )
              : selectedPaper.keywords ||
                "",

          journal:
            selectedPaper.journal ||
            "",

          publicationYear:
            selectedPaper.publicationYear ||
            null,

          version:
            selectedPaper.version ||
            "1.0",
        };


        form.setFieldsValue(
          initialValues
        );


        setFormValues(
          initialValues
        );


        // ======================================
        // CATEGORIES
        // ======================================

        if (
          categoriesResponse.ok
        ) {

          const categoryData =
            await categoriesResponse.json();


          if (
            Array.isArray(
              categoryData
            )
          ) {

            setCategories(
              categoryData
            );

          } else if (
            Array.isArray(
              categoryData?.content
            )
          ) {

            setCategories(
              categoryData.content
            );

          } else {

            setCategories([]);
          }

        } else {

          setCategories([]);
        }


      } catch (err) {

        console.error(
          "Edit paper load error:",
          err
        );


        setError(
          err.message ||
          "Unable to load paper."
        );


      } finally {

        setLoading(false);
      }
    };


  useEffect(() => {

    if (id) {

      loadData();
    }

    // eslint-disable-next-line
  }, [id]);


  // ==========================================
  // CATEGORY OPTIONS
  // ==========================================

  const categoryOptions =
    useMemo(() => {

      return categories.map(
        (category) => ({

          value:
            category.id,

          label:
            category.name ||
            category.title ||
            `Category ${category.id}`,
        })
      );

    }, [categories]);


  // ==========================================
  // SAVE CHANGES
  // ==========================================

  const handleSubmit =
    async (values) => {

      if (
        !paper ||
        !isEditable(
          paper.status
        )
      ) {

        message.warning(
          "This publication can no longer be edited."
        );

        return;
      }


      setSaving(true);
      setError("");


      try {

        const body = {

          title:
            values.title.trim(),

          abstractText:
            values.abstractText.trim(),

          categoryId:
            Number(
              values.categoryId
            ),

          keywords:
            values.keywords
              ?.trim() ||
            null,

          journal:
            values.journal
              ?.trim() ||
            null,

          publicationYear:
            values.publicationYear
              ? Number(
                  values.publicationYear
                )
              : null,

          version:
            values.version
              ?.trim() ||
            "1.0",
        };


        const response =
          await fetch(
            `${API_BASE}/api/papers/${id}`,
            {
              method: "PUT",

              headers: {
                "Content-Type":
                  "application/json",

                Authorization:
                  `Bearer ${token}`,
              },

              body:
                JSON.stringify(
                  body
                ),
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
            "You do not have permission to edit this paper."
          );
        }


        if (
          response.status ===
          404
        ) {

          throw new Error(
            "Paper was not found."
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
            "Unable to update research paper."
          );
        }


        message.success(
          "Research paper updated successfully."
        );


        navigate(
          "/my-papers"
        );


      } catch (err) {

        console.error(
          "Paper update error:",
          err
        );


        setError(
          err.message ||
          "Unable to update paper."
        );


      } finally {

        setSaving(false);
      }
    };


  // ==========================================
  // FORM CHANGE
  // ==========================================

  const handleValuesChange =
    (
      changedValues,
      allValues
    ) => {

      setFormValues({
        ...allValues,
      });
    };


  // ==========================================
  // COMPLETION
  // ==========================================

  const completedFields =
    [
      Boolean(
        formValues.title
          ?.trim()
      ),

      Boolean(
        formValues.abstractText
          ?.trim()
      ),

      Boolean(
        formValues.categoryId
      ),

      Boolean(
        formValues.version
          ?.trim()
      ),
    ].filter(Boolean).length;


  const completeness =
    Math.round(
      (
        completedFields /
        4
      ) * 100
    );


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
          Loading research paper...
        </span>

      </div>
    );
  }


  // ==========================================
  // ERROR WITHOUT PAPER
  // ==========================================

  if (
    error &&
    !paper
  ) {

    return (

      <div
        className=
          "ss-error-state"
      >

        <Alert
          type="error"

          showIcon

          message=
            "Unable to open paper"

          description={
            error
          }

          action={

            <Button
              size="small"

              onClick={
                loadData
              }
            >
              Retry
            </Button>
          }
        />


        <Button
          onClick={() =>
            navigate(
              "/my-papers"
            )
          }
        >
          Back to My Papers
        </Button>

      </div>
    );
  }


  const editable =
    isEditable(
      paper?.status
    );


  // ==========================================
  // UI
  // ==========================================

  return (

    <div
      className=
        "ss-edit-paper-page"
    >

      {/* =====================================
          HEADER
      ====================================== */}

      <section
        className=
          "ss-edit-paper-header"
      >

        <div>

          <div
            className=
              "ss-section-label"
          >
            AUTHOR WORKSPACE
          </div>


          <h1>
            Edit Research Paper
          </h1>


          <p>
            Update the metadata and
            research information for
            your submission.
          </p>

        </div>


        <div
          className=
            "ss-edit-header-actions"
        >

          <Tag
            color={
              getStatusColor(
                paper?.status
              )
            }
          >
            {
              paper?.status
            }
          </Tag>


          <Button
            onClick={() =>
              navigate(
                "/my-papers"
              )
            }
          >
            Back to My Papers
          </Button>

        </div>

      </section>


      {/* =====================================
          STATUS MESSAGE
      ====================================== */}

      {paper?.status ===
        "REJECTED" && (

        <Alert
          className=
            "ss-edit-paper-alert"

          type="error"

          showIcon

          message=
            "This paper was rejected"

          description={
            paper.flagReason
              ? `Reviewer feedback: ${paper.flagReason}`
              : "Review the paper information and make the required changes before continuing."
          }
        />

      )}


      {paper?.status ===
        "FLAGGED" && (

        <Alert
          className=
            "ss-edit-paper-alert"

          type="warning"

          showIcon

          message=
            "This paper requires attention"

          description={
            paper.flagReason
              ? `Flag reason: ${paper.flagReason}`
              : "A reviewer has flagged this submission for additional review."
          }
        />

      )}


      {paper?.status ===
        "PENDING" && (

        <Alert
          className=
            "ss-edit-paper-alert"

          type="info"

          showIcon

          message=
            "This paper is awaiting review"

          description=
            "You can update the research information while the submission remains editable."
        />

      )}


      {paper?.status ===
        "APPROVED" && (

        <Alert
          className=
            "ss-edit-paper-alert"

          type="success"

          showIcon

          message=
            "This publication is approved"

          description=
            "Approved publications are locked to protect the published version."
        />

      )}


      {error && paper && (

        <Alert
          className=
            "ss-edit-paper-alert"

          type="error"

          showIcon

          message={
            error
          }
        />

      )}


      {/* =====================================
          LAYOUT
      ====================================== */}

      <div
        className=
          "ss-edit-paper-layout"
      >

        {/* ===================================
            FORM
        ==================================== */}

        <main>

          <Form
            form={form}

            layout="vertical"

            requiredMark={
              false
            }

            disabled={
              !editable
            }

            onValuesChange={
              handleValuesChange
            }

            onFinish={
              handleSubmit
            }
          >

            {/* ===============================
                BASIC INFORMATION
            ================================ */}

            <section
              className=
                "ss-edit-card"
            >

              <div
                className=
                  "ss-edit-card-heading"
              >

                <span>
                  01
                </span>


                <div>

                  <h2>
                    Research Information
                  </h2>


                  <p>
                    Update the title,
                    abstract and
                    searchable keywords.
                  </p>

                </div>

              </div>


              <Form.Item
                label="Research Title"

                name="title"

                rules={[
                  {
                    required: true,

                    message:
                      "Please enter the research title.",
                  },

                  {
                    min: 5,

                    message:
                      "Research title is too short.",
                  },

                  {
                    max: 200,

                    message:
                      "Maximum 200 characters allowed.",
                  },
                ]}
              >

                <Input
                  placeholder=
                    "Research paper title"

                  maxLength={200}

                  showCount
                />

              </Form.Item>


              <Form.Item
                label="Abstract"

                name="abstractText"

                rules={[
                  {
                    required: true,

                    message:
                      "Please enter the abstract.",
                  },

                  {
                    min: 20,

                    message:
                      "Please provide a more detailed abstract.",
                  },
                ]}
              >

                <TextArea
                  rows={7}

                  maxLength={2000}

                  showCount

                  placeholder=
                    "Describe the research objective, methodology, findings and contribution..."
                />

              </Form.Item>


              <Form.Item
                label="Keywords"

                name="keywords"
              >

                <Input
                  placeholder=
                    "machine learning, IoT, prediction"

                  maxLength={500}
                />

              </Form.Item>


              <p
                className=
                  "ss-edit-form-hint"
              >
                Separate keywords using
                commas.
              </p>

            </section>


            {/* ===============================
                PUBLICATION METADATA
            ================================ */}

            <section
              className=
                "ss-edit-card"
            >

              <div
                className=
                  "ss-edit-card-heading"
              >

                <span>
                  02
                </span>


                <div>

                  <h2>
                    Publication Metadata
                  </h2>


                  <p>
                    Keep the academic
                    information accurate
                    and consistent.
                  </p>

                </div>

              </div>


              <div
                className=
                  "ss-edit-two-column"
              >

                <Form.Item
                  label="Research Category"

                  name="categoryId"

                  rules={[
                    {
                      required: true,

                      message:
                        "Please select a category.",
                    },
                  ]}
                >

                  <Select
                    placeholder=
                      "Select category"

                    options={
                      categoryOptions
                    }
                  />

                </Form.Item>


                <Form.Item
                  label="Publication Year"

                  name="publicationYear"
                >

                  <InputNumber
                    style={{
                      width: "100%",
                    }}

                    placeholder="2026"

                    min={1900}

                    max={
                      new Date()
                        .getFullYear() +
                      1
                    }

                    controls={
                      false
                    }
                  />

                </Form.Item>

              </div>


              <div
                className=
                  "ss-edit-two-column"
              >

                <Form.Item
                  label="Journal / Conference"

                  name="journal"
                >

                  <Input
                    placeholder=
                      "Optional journal or conference"

                    maxLength={200}
                  />

                </Form.Item>


                <Form.Item
                  label="Version"

                  name="version"

                  rules={[
                    {
                      required: true,

                      message:
                        "Please enter a version.",
                    },
                  ]}
                >

                  <Input
                    placeholder="1.0"

                    maxLength={20}
                  />

                </Form.Item>

              </div>

            </section>


            {/* ===============================
                ACTIONS
            ================================ */}

            <section
              className=
                "ss-edit-actions"
            >

              <Button
                onClick={() =>
                  navigate(
                    "/my-papers"
                  )
                }
              >
                Cancel
              </Button>


              {editable && (

                <Button
                  type="primary"

                  htmlType="submit"

                  loading={
                    saving
                  }
                >
                  Save Changes
                </Button>

              )}

            </section>

          </Form>

        </main>


        {/* ===================================
            SIDEBAR
        ==================================== */}

        <aside
          className=
            "ss-edit-sidebar"
        >

          {/* CURRENT PAPER */}

          <section
            className=
              "ss-edit-side-card"
          >

            <div
              className=
                "ss-edit-side-title"
            >
              Current Submission
            </div>


            <div
              className=
                "ss-edit-detail"
            >

              <span>
                Paper ID
              </span>

              <strong>
                #{paper?.id}
              </strong>

            </div>


            <div
              className=
                "ss-edit-detail"
            >

              <span>
                Status
              </span>

              <Tag
                color={
                  getStatusColor(
                    paper?.status
                  )
                }
              >
                {
                  paper?.status
                }
              </Tag>

            </div>


            <div
              className=
                "ss-edit-detail"
            >

              <span>
                Submitted
              </span>

              <strong>
                {
                  formatDate(
                    paper?.uploadDate
                  )
                }
              </strong>

            </div>


            <div
              className=
                "ss-edit-detail"
            >

              <span>
                Current Category
              </span>

              <strong>
                {
                  getCategoryName(
                    paper?.category
                  )
                }
              </strong>

            </div>


            <div
              className=
                "ss-edit-detail"
            >

              <span>
                Current Version
              </span>

              <strong>
                {
                  paper?.version ||
                  "1.0"
                }
              </strong>

            </div>

          </section>


          {/* COMPLETENESS */}

          <section
            className=
              "ss-edit-side-card"
          >

            <div
              className=
                "ss-edit-side-title"
            >
              Metadata Completeness
            </div>


            <div
              className=
                "ss-edit-progress-value"
            >
              {completeness}%
            </div>


            <div
              className=
                "ss-edit-progress"
            >

              <div
                style={{
                  width:
                    `${completeness}%`,
                }}
              />

            </div>


            <div
              className=
                "ss-edit-checklist"
            >

              <div
                className={
                  formValues.title
                    ?.trim()
                    ? "done"
                    : ""
                }
              >

                <span>
                  {
                    formValues.title
                      ?.trim()
                      ? "✓"
                      : "1"
                  }
                </span>

                Research title
              </div>


              <div
                className={
                  formValues.abstractText
                    ?.trim()
                    ? "done"
                    : ""
                }
              >

                <span>
                  {
                    formValues.abstractText
                      ?.trim()
                      ? "✓"
                      : "2"
                  }
                </span>

                Abstract
              </div>


              <div
                className={
                  formValues.categoryId
                    ? "done"
                    : ""
                }
              >

                <span>
                  {
                    formValues.categoryId
                      ? "✓"
                      : "3"
                  }
                </span>

                Category
              </div>


              <div
                className={
                  formValues.version
                    ?.trim()
                    ? "done"
                    : ""
                }
              >

                <span>
                  {
                    formValues.version
                      ?.trim()
                      ? "✓"
                      : "4"
                  }
                </span>

                Version
              </div>

            </div>

          </section>


          {/* STATUS INFORMATION */}

          <section
            className=
              "ss-edit-side-card ss-edit-help-card"
          >

            <strong>
              {
                editable
                  ? "Editing enabled"
                  : "Publication locked"
              }
            </strong>


            <p>
              {
                editable

                  ? "Save your changes when the updated information is ready. The submission will remain part of the ScholarStream review workflow."

                  : "Approved publications cannot be modified from this page."
              }
            </p>

          </section>

        </aside>

      </div>

    </div>
  );
};


export default EditPaper;