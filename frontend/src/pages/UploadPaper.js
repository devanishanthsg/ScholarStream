import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Alert,
  Button,
  Input,
  InputNumber,
  Spin,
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


function UploadPaper() {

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
    categories,
    setCategories,
  ] = useState([]);


  const [
    categoryLoading,
    setCategoryLoading,
  ] = useState(true);


  const [
    loading,
    setLoading,
  ] = useState(false);


  const [
    error,
    setError,
  ] = useState("");


  const [
    file,
    setFile,
  ] = useState(null);


  const [
    dragActive,
    setDragActive,
  ] = useState(false);


  const [
    formValues,
    setFormValues,
  ] = useState({

    title: "",

    abstractText: "",

    categoryId: "",

    keywords: "",

    journal: "",

    publicationYear: "",

    version: "1.0",
  });


  // ==========================================
  // FETCH CATEGORIES
  // ==========================================

  const fetchCategories =
    async () => {

      setCategoryLoading(true);


      try {

        const headers = {};


        if (token) {

          headers.Authorization =
            `Bearer ${token}`;
        }


        const response =
          await fetch(
            `${API_BASE}/api/papers/category/all`,
            {
              method: "GET",

              headers,
            }
          );


        if (!response.ok) {

          throw new Error(
            "Unable to load research areas."
          );
        }


        const data =
          await response.json();


        if (
          Array.isArray(data)
        ) {

          setCategories(data);

        } else if (
          Array.isArray(
            data?.content
          )
        ) {

          setCategories(
            data.content
          );

        } else {

          setCategories([]);
        }


      } catch (err) {

        console.error(
          "Research area loading error:",
          err
        );


        setCategories([]);


      } finally {

        setCategoryLoading(false);
      }
    };


  useEffect(() => {

    fetchCategories();

    // eslint-disable-next-line
  }, []);


  // ==========================================
  // CATEGORY OPTIONS
  // ==========================================

  const categoryOptions =
    useMemo(() => {

      return categories.map(
        (item) => ({

          value:
            item.id,

          label:
            item.name ||
            item.title ||
            `Research Area ${item.id}`,
        })
      );

    }, [categories]);


  // ==========================================
  // UPDATE FIELD
  // ==========================================

  const updateField =
    (
      field,
      value
    ) => {

      setFormValues(
        (previous) => ({

          ...previous,

          [field]:
            value,
        })
      );
    };


  // ==========================================
  // RESEARCH AREA CHANGE
  // ==========================================

  const handleCategoryChange =
    (event) => {

      updateField(
        "categoryId",
        event.target.value
      );
    };


  // ==========================================
  // SELECTED AREA
  // ==========================================

  const selectedCategoryName =
    useMemo(() => {

      const selected =
        categoryOptions.find(
          (item) =>
            String(
              item.value
            ) ===
            String(
              formValues.categoryId
            )
        );


      return (
        selected?.label ||
        ""
      );

    }, [
      categoryOptions,
      formValues.categoryId,
    ]);


  // ==========================================
  // FILE SIZE
  // ==========================================

  const formatFileSize =
    (bytes) => {

      if (!bytes) {

        return "0 KB";
      }


      const kb =
        bytes / 1024;


      if (kb < 1024) {

        return `${kb.toFixed(
          1
        )} KB`;
      }


      return `${(
        kb / 1024
      ).toFixed(
        2
      )} MB`;
    };


  // ==========================================
  // VALIDATE PDF
  // ==========================================

  const validateFile =
    (selectedFile) => {

      if (!selectedFile) {

        return false;
      }


      const isPdf =
        selectedFile.type ===
          "application/pdf" ||
        selectedFile.name
          ?.toLowerCase()
          .endsWith(
            ".pdf"
          );


      if (!isPdf) {

        message.error(
          "Only PDF research papers can be uploaded."
        );


        return false;
      }


      return true;
    };


  // ==========================================
  // SELECT FILE
  // ==========================================

  const selectFile =
    (selectedFile) => {

      if (
        validateFile(
          selectedFile
        )
      ) {

        setFile(
          selectedFile
        );


        setError("");
      }
    };


  // ==========================================
  // FILE INPUT
  // ==========================================

  const handleFileInput =
    (event) => {

      const selectedFile =
        event.target
          .files?.[0];


      if (selectedFile) {

        selectFile(
          selectedFile
        );
      }
    };


  // ==========================================
  // DRAG DROP
  // ==========================================

  const handleDrop =
    (event) => {

      event.preventDefault();


      setDragActive(
        false
      );


      const selectedFile =
        event.dataTransfer
          ?.files?.[0];


      if (selectedFile) {

        selectFile(
          selectedFile
        );
      }
    };


  // ==========================================
  // SAFE RESPONSE
  // ==========================================

  const readResponse =
    async (response) => {

      const text =
        await response.text();


      if (!text) {

        return {};
      }


      try {

        return JSON.parse(
          text
        );

      } catch {

        return text;
      }
    };


  // ==========================================
  // SUBMIT PAPER
  // ==========================================

  const handleSubmit =
    async (event) => {

      if (
        event?.preventDefault
      ) {

        event.preventDefault();
      }


      setError("");


      // ======================================
      // TITLE VALIDATION
      // ======================================

      if (
        !formValues.title
          .trim()
      ) {

        setError(
          "Please enter the research paper title."
        );


        return;
      }


      // ======================================
      // ABSTRACT VALIDATION
      // ======================================

      if (
        !formValues.abstractText
          .trim()
      ) {

        setError(
          "Please enter the research abstract."
        );


        return;
      }


      // ======================================
      // RESEARCH AREA VALIDATION
      // ======================================

      if (
        !formValues.categoryId
      ) {

        setError(
          "Please select a research area."
        );


        return;
      }


      // ======================================
      // PDF VALIDATION
      // ======================================

      if (!file) {

        setError(
          "Please attach the research paper PDF before submitting."
        );


        return;
      }


      setLoading(true);


      try {

        const formData =
          new FormData();


        // ====================================
        // BACKEND FIELD NAMES
        // ====================================

        formData.append(
          "title",
          formValues.title
            .trim()
        );


        formData.append(
          "abstractText",
          formValues
            .abstractText
            .trim()
        );


        formData.append(
          "categoryId",
          String(
            formValues.categoryId
          )
        );


        formData.append(
          "keywords",
          formValues.keywords
            .trim()
        );


        formData.append(
          "journal",
          formValues.journal
            .trim()
        );


        if (
          formValues
            .publicationYear
        ) {

          formData.append(
            "publicationYear",
            String(
              formValues
                .publicationYear
            )
          );
        }


        formData.append(
          "version",
          formValues.version
            .trim() ||
            "1.0"
        );


        formData.append(
          "file",
          file
        );


        // ====================================
        // AUTH HEADER
        // ====================================

        const headers = {};


        if (token) {

          headers.Authorization =
            `Bearer ${token}`;
        }


        // ====================================
        // UPLOAD
        // ====================================

        const response =
          await fetch(
            `${API_BASE}/api/papers/upload`,
            {
              method:
                "POST",

              headers,

              body:
                formData,
            }
          );


        const data =
          await readResponse(
            response
          );


        // ====================================
        // 401
        // ====================================

        if (
          response.status ===
          401
        ) {

          throw new Error(
            "Your login session has expired. Please sign in again."
          );
        }


        // ====================================
        // 403
        // ====================================

        if (
          response.status ===
          403
        ) {

          throw new Error(
            "Only Author accounts can submit research papers."
          );
        }


        // ====================================
        // OTHER ERROR
        // ====================================

        if (!response.ok) {

          const backendMessage =
            typeof data ===
            "object"

              ? (
                  data?.message ||
                  data?.error
                )

              : data;


          throw new Error(
            backendMessage ||
            "Unable to submit research paper."
          );
        }


        // ====================================
        // SUCCESS
        // ====================================

        message.success(
          "Research paper submitted successfully."
        );


        navigate(
          "/my-papers"
        );


      } catch (err) {

        console.error(
          "Paper upload error:",
          err
        );


        setError(
          err.message ||
          "Unable to submit research paper."
        );


      } finally {

        setLoading(false);
      }
    };


  // ==========================================
  // RESET FORM
  // ==========================================

  const handleReset = () => {

    setFormValues({

      title: "",

      abstractText: "",

      categoryId: "",

      keywords: "",

      journal: "",

      publicationYear: "",

      version: "1.0",
    });


    setFile(null);

    setError("");
  };


  // ==========================================
  // COMPLETION PERCENTAGE
  // ==========================================

  const completedFields =
    [

      Boolean(
        formValues.title
          .trim()
      ),

      Boolean(
        formValues
          .abstractText
          .trim()
      ),

      Boolean(
        formValues.categoryId
      ),

      Boolean(file),

    ].filter(
      Boolean
    ).length;


  const readiness =
    Math.round(
      (
        completedFields /
        4
      ) *
      100
    );


  // ==========================================
  // UI
  // ==========================================

  return (

    <div
      className=
        "ss-upload-page"
    >

      {/* =====================================
          PAGE HEADER
      ====================================== */}

      <section
        className=
          "ss-upload-header"
      >

        <div>

          <div
            className=
              "ss-section-label"
          >
            AUTHOR WORKSPACE
          </div>


          <h1>
            Submit Research Paper
          </h1>


          <p>
            Add publication information
            and upload your research PDF.
            The submission will enter the
            ScholarStream review workflow.
          </p>

        </div>


        <Button
          onClick={() =>
            navigate(
              "/my-papers"
            )
          }
        >
          My Papers
        </Button>

      </section>


      {/* =====================================
          ERROR
      ====================================== */}

      {error && (

        <Alert
          type="error"

          showIcon

          message={
            error
          }

          className=
            "ss-upload-alert"
        />

      )}


      {/* =====================================
          PAGE LAYOUT
      ====================================== */}

      <div
        className=
          "ss-upload-layout"
      >

        {/* ===================================
            MAIN FORM
        ==================================== */}

        <main
          className=
            "ss-upload-main"
        >

          <form
            onSubmit={
              handleSubmit
            }
          >

            {/* ===============================
                SECTION 1
            ================================ */}

            <section
              className=
                "ss-upload-card"
            >

              <div
                className=
                  "ss-upload-card-header"
              >

                <span
                  className=
                    "ss-upload-step"
                >
                  01
                </span>


                <div>

                  <h2>
                    Research Information
                  </h2>


                  <p>
                    Enter the core
                    information used to
                    identify your
                    research.
                  </p>

                </div>

              </div>


              {/* =============================
                  TITLE
              ============================== */}

              <div
                className=
                  "ss-upload-field"
              >

                <label
                  htmlFor=
                    "paper-title"
                >
                  Research Title
                </label>


                <Input
                  id="paper-title"

                  placeholder=
                    "Paper title"

                  maxLength={200}

                  value={
                    formValues.title
                  }

                  onChange={
                    (event) =>
                      updateField(
                        "title",
                        event.target.value
                      )
                  }
                />


                {/* ===========================
                    TITLE PREVIEW
                ============================ */}

                {formValues.title && (

                  <div
                    className=
                      "ss-upload-live-preview"
                  >

                    <span>
                      Research Preview
                    </span>


                    <strong>
                      {
                        formValues.title
                      }
                    </strong>

                  </div>

                )}

              </div>


              {/* =============================
                  ABSTRACT
              ============================== */}

              <div
                className=
                  "ss-upload-field"
              >

                <label
                  htmlFor=
                    "paper-abstract"
                >
                  Abstract
                </label>


                <TextArea
                  id="paper-abstract"

                  rows={7}

                  placeholder=
                    "Describe the research objective, methodology, findings and contribution..."

                  maxLength={2000}

                  value={
                    formValues
                      .abstractText
                  }

                  onChange={
                    (event) =>
                      updateField(
                        "abstractText",
                        event.target.value
                      )
                  }
                />

              </div>


              {/* =============================
                  KEYWORDS
              ============================== */}

              <div
                className=
                  "ss-upload-field"
              >

                <label
                  htmlFor=
                    "paper-keywords"
                >
                  Keywords
                </label>


                <Input
                  id="paper-keywords"

                  placeholder=
                    "Example: machine learning, IoT, predictive maintenance"

                  maxLength={500}

                  value={
                    formValues.keywords
                  }

                  onChange={
                    (event) =>
                      updateField(
                        "keywords",
                        event.target.value
                      )
                  }
                />


                <div
                  className=
                    "ss-form-hint"
                >
                  Separate multiple
                  keywords using commas.
                </div>

              </div>

            </section>


            {/* ===============================
                SECTION 2
            ================================ */}

            <section
              className=
                "ss-upload-card"
            >

              <div
                className=
                  "ss-upload-card-header"
              >

                <span
                  className=
                    "ss-upload-step"
                >
                  02
                </span>


                <div>

                  <h2>
                    Publication Metadata
                  </h2>


                  <p>
                    Add the academic
                    information used to
                    organize the paper.
                  </p>

                </div>

              </div>


              <div
                className=
                  "ss-upload-two-column"
              >

                {/* ===========================
                    CATEGORY

                    IMPORTANT:
                    This is the ONLY visible
                    "Category" text.
                ============================ */}

                <div
                  className=
                    "ss-upload-field"
                >

                  <label
                    htmlFor=
                      "research-category"
                  >
                    Research Category
                  </label>


                  {categoryLoading ? (

                    <div
                      className=
                        "ss-category-loading"
                    >

                      <Spin
                        size="small"
                      />


                      <span>
                        Loading research areas...
                      </span>

                    </div>

                  ) : (

                    <select
                      id=
                        "research-category"

                      aria-label=
                        "Research area"

                      className=
                        "ss-upload-native-select"

                      value={
                        formValues
                          .categoryId
                      }

                      onChange={
                        handleCategoryChange
                      }
                    >

                      <option
                        value=""
                      >
                        Select research area
                      </option>


                      {categoryOptions.map(
                        (item) => (

                          <option
                            key={
                              item.value
                            }

                            value={
                              item.value
                            }
                          >
                            {
                              item.label
                            }
                          </option>

                        )
                      )}

                    </select>

                  )}


                  {/* ===========================
                      SELECTED AREA
                  ============================ */}

                  {selectedCategoryName && (

                    <div
                      className=
                        "ss-upload-category-preview"
                    >

                      Selected Area:{" "}

                      <strong>
                        {
                          selectedCategoryName
                        }
                      </strong>

                    </div>

                  )}

                </div>


                {/* ===========================
                    YEAR
                ============================ */}

                <div
                  className=
                    "ss-upload-field"
                >

                  <label
                    htmlFor=
                      "publication-year"
                  >
                    Publication Year
                  </label>


                  <InputNumber
                    id=
                      "publication-year"

                    style={{
                      width:
                        "100%",
                    }}

                    placeholder=
                      "2026"

                    min={1900}

                    max={
                      new Date()
                        .getFullYear() +
                      1
                    }

                    controls={
                      false
                    }

                    value={
                      formValues
                        .publicationYear ||
                      undefined
                    }

                    onChange={
                      (value) =>
                        updateField(
                          "publicationYear",
                          value || ""
                        )
                    }
                  />

                </div>

              </div>


              <div
                className=
                  "ss-upload-two-column"
              >

                {/* ===========================
                    JOURNAL
                ============================ */}

                <div
                  className=
                    "ss-upload-field"
                >

                  <label
                    htmlFor=
                      "journal"
                  >
                    Journal / Conference
                  </label>


                  <Input
                    id="journal"

                    placeholder=
                      "Optional journal or conference name"

                    maxLength={200}

                    value={
                      formValues.journal
                    }

                    onChange={
                      (event) =>
                        updateField(
                          "journal",
                          event.target.value
                        )
                    }
                  />

                </div>


                {/* ===========================
                    VERSION
                ============================ */}

                <div
                  className=
                    "ss-upload-field"
                >

                  <label
                    htmlFor=
                      "version"
                  >
                    Version
                  </label>


                  <Input
                    id="version"

                    placeholder=
                      "1.0"

                    maxLength={20}

                    value={
                      formValues.version
                    }

                    onChange={
                      (event) =>
                        updateField(
                          "version",
                          event.target.value
                        )
                    }
                  />

                </div>

              </div>

            </section>


            {/* ===============================
                SECTION 3
            ================================ */}

            <section
              className=
                "ss-upload-card"
            >

              <div
                className=
                  "ss-upload-card-header"
              >

                <span
                  className=
                    "ss-upload-step"
                >
                  03
                </span>


                <div>

                  <h2>
                    Research Document
                  </h2>


                  <p>
                    Attach the final PDF
                    that reviewers will
                    evaluate.
                  </p>

                </div>

              </div>


              {!file ? (

                <label
                  className={
                    dragActive

                      ? "ss-pdf-dropzone active"

                      : "ss-pdf-dropzone"
                  }

                  onDragEnter={
                    (event) => {

                      event
                        .preventDefault();


                      setDragActive(
                        true
                      );
                    }
                  }

                  onDragOver={
                    (event) => {

                      event
                        .preventDefault();


                      setDragActive(
                        true
                      );
                    }
                  }

                  onDragLeave={
                    (event) => {

                      event
                        .preventDefault();


                      setDragActive(
                        false
                      );
                    }
                  }

                  onDrop={
                    handleDrop
                  }
                >

                  <input
                    type="file"

                    accept=
                      "application/pdf,.pdf"

                    onChange={
                      handleFileInput
                    }
                  />


                  <div
                    className=
                      "ss-pdf-symbol"
                  >
                    PDF
                  </div>


                  <strong>
                    Drop your research
                    PDF here
                  </strong>


                  <p>
                    or click to select
                    the document
                  </p>


                  <span>
                    PDF files only
                  </span>

                </label>

              ) : (

                <div
                  className=
                    "ss-selected-file"
                >

                  <div
                    className=
                      "ss-selected-file-icon"
                  >
                    PDF
                  </div>


                  <div
                    className=
                      "ss-selected-file-info"
                  >

                    <strong>
                      {
                        file.name
                      }
                    </strong>


                    <span>
                      {
                        formatFileSize(
                          file.size
                        )
                      }
                    </span>

                  </div>


                  <div
                    className=
                      "ss-selected-file-status"
                  >
                    Ready
                  </div>


                  <Button
                    danger

                    size="small"

                    type="button"

                    onClick={() =>
                      setFile(null)
                    }
                  >
                    Remove
                  </Button>

                </div>

              )}

            </section>


            {/* ===============================
                FORM ACTIONS
            ================================ */}

            <section
              className=
                "ss-upload-actions"
            >

              <Button
                type="button"

                onClick={
                  handleReset
                }
              >
                Clear Form
              </Button>


              <div>

                <Button
                  type="button"

                  onClick={() =>
                    navigate(
                      "/my-papers"
                    )
                  }
                >
                  Cancel
                </Button>


                <Button
                  type="primary"

                  htmlType="submit"

                  loading={
                    loading
                  }
                >
                  Submit for Review
                </Button>

              </div>

            </section>

          </form>

        </main>


        {/* ===================================
            SIDEBAR
        ==================================== */}

        <aside
          className=
            "ss-upload-sidebar"
        >

          {/* =================================
              READINESS
          ================================== */}

          <section
            className=
              "ss-upload-side-card"
          >

            <div
              className=
                "ss-upload-side-heading"
            >
              Submission Readiness
            </div>


            <div
              className=
                "ss-readiness-value"
            >
              {readiness}%
            </div>


            <div
              className=
                "ss-readiness-track"
            >

              <div
                style={{
                  width:
                    `${readiness}%`,
                }}
              />

            </div>


            <div
              className=
                "ss-readiness-list"
            >

              {/* TITLE */}

              <div
                className={
                  formValues.title
                    .trim()

                    ? "complete"

                    : ""
                }
              >

                <span>
                  {
                    formValues.title
                      .trim()
                      ? "✓"
                      : "1"
                  }
                </span>


                Research title

              </div>


              {/* ABSTRACT */}

              <div
                className={
                  formValues
                    .abstractText
                    .trim()

                    ? "complete"

                    : ""
                }
              >

                <span>
                  {
                    formValues
                      .abstractText
                      .trim()
                      ? "✓"
                      : "2"
                  }
                </span>


                Abstract

              </div>


              {/* AREA */}

              <div
                className={
                  formValues.categoryId

                    ? "complete"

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


                Research area

              </div>


              {/* PDF */}

              <div
                className={
                  file
                    ? "complete"
                    : ""
                }
              >

                <span>
                  {
                    file
                      ? "✓"
                      : "4"
                  }
                </span>


                PDF document

              </div>

            </div>

          </section>


          {/* =================================
              WORKFLOW
          ================================== */}

          <section
            className=
              "ss-upload-side-card"
          >

            <div
              className=
                "ss-upload-side-heading"
            >
              Review Workflow
            </div>


            <div
              className=
                "ss-review-flow"
            >

              <div>

                <span>
                  1
                </span>


                <div>

                  <strong>
                    Submit
                  </strong>


                  <p>
                    Paper enters the
                    repository as a
                    pending submission.
                  </p>

                </div>

              </div>


              <div>

                <span>
                  2
                </span>


                <div>

                  <strong>
                    Review
                  </strong>


                  <p>
                    A reviewer evaluates
                    the research paper.
                  </p>

                </div>

              </div>


              <div>

                <span>
                  3
                </span>


                <div>

                  <strong>
                    Publish
                  </strong>


                  <p>
                    Approved research
                    becomes publicly
                    available.
                  </p>

                </div>

              </div>

            </div>

          </section>


          {/* =================================
              TIP
          ================================== */}

          <section
            className=
              "ss-upload-side-card ss-upload-tip"
          >

            <strong>
              Before submitting
            </strong>


            <p>
              Check the research title,
              abstract, research area
              and PDF before sending the
              paper for review.
            </p>

          </section>

        </aside>

      </div>

    </div>
  );
}


export default UploadPaper;