import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Alert,
  Button,
  Card,
  Empty,
  Input,
  Pagination,
  Select,
  Spin,
  Tag,
} from "antd";

import {
  useLocation,
  useNavigate,
} from "react-router-dom";

import axios from "axios";

import "../styles/scholarstream.css";


const API_BASE =
  "http://localhost:8080";


function PaperList() {

  const navigate =
    useNavigate();


  const location =
    useLocation();


  // ==========================================
  // URL PARAMETERS
  // ==========================================

  const initialParams =
    new URLSearchParams(
      location.search
    );


  const initialSearch =
    initialParams.get("q") ||
    "";


  const initialCategory =
    initialParams.get(
      "category"
    ) ||
    "ALL";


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
    error,
    setError,
  ] = useState("");


  const [
    searchText,
    setSearchText,
  ] = useState(
    initialSearch
  );


  const [
    categoryFilter,
    setCategoryFilter,
  ] = useState(
    initialCategory
  );


  const [
    yearFilter,
    setYearFilter,
  ] = useState("ALL");


  const [
    sortOrder,
    setSortOrder,
  ] = useState(
    "NEWEST"
  );


  const [
    currentPage,
    setCurrentPage,
  ] = useState(1);


  const pageSize = 6;


  // ==========================================
  // CATEGORY DEFINITIONS
  // ==========================================

  const categoryDefinitions = {

    ai: {
      label:
        "Artificial Intelligence",

      aliases: [
        "ai",
        "artificial intelligence",
        "machine learning",
      ],
    },


    "data-science": {
      label:
        "Data Science",

      aliases: [
        "data science",
        "datascience",
        "data analytics",
        "analytics",
      ],
    },


    networks: {
      label:
        "Computer Networks",

      aliases: [
        "networks",
        "network",
        "computer networks",
        "computer network",
        "networking",
      ],
    },


    "cyber-security": {
      label:
        "Cyber Security",

      aliases: [
        "cyber security",
        "cybersecurity",
        "security",
        "information security",
      ],
    },
  };


  // ==========================================
  // SYNC URL
  // ==========================================

  useEffect(() => {

    const params =
      new URLSearchParams(
        location.search
      );


    const query =
      params.get("q") ||
      "";


    const category =
      params.get(
        "category"
      ) ||
      "ALL";


    setSearchText(
      query
    );


    setCategoryFilter(
      category
    );


    setCurrentPage(1);

  }, [
    location.search,
  ]);


  // ==========================================
  // FETCH PAPERS
  // ==========================================

  const fetchPapers =
    async (
      search = ""
    ) => {

      setLoading(true);

      setError("");


      try {

        const query =
          search.trim();


        const url =
          query

            ? `${API_BASE}/api/papers/search/app?q=${encodeURIComponent(
                query
              )}`

            : `${API_BASE}/api/papers`;


        const response =
          await axios.get(
            url
          );


        const data =
          response?.data;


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
          "Paper loading error:",
          err
        );


        setError(
          "ScholarStream could not load the research repository."
        );


        setPapers([]);


      } finally {

        setLoading(false);
      }
    };


  // ==========================================
  // SEARCH EFFECT
  // ==========================================

  useEffect(() => {

    fetchPapers(
      searchText
    );

    // eslint-disable-next-line
  }, [
    searchText,
  ]);


  // ==========================================
  // RESET PAGE
  // ==========================================

  useEffect(() => {

    setCurrentPage(1);

  }, [
    categoryFilter,
    yearFilter,
    sortOrder,
  ]);


  // ==========================================
  // GET CATEGORY NAME
  // ==========================================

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


  // ==========================================
  // NORMALIZE TEXT
  // ==========================================

  const normalize =
    (value) => {

      return String(
        value || ""
      )
        .toLowerCase()
        .trim()
        .replace(
          /[-_]+/g,
          " "
        )
        .replace(
          /\s+/g,
          " "
        );
    };


  // ==========================================
  // CATEGORY MATCHING
  // ==========================================

  const matchesCategory =
    (
      paper,
      filter
    ) => {

      if (
        !filter ||
        filter === "ALL"
      ) {

        return true;
      }


      const paperCategory =
        normalize(
          getCategoryName(
            paper
          )
        );


      // --------------------------------------
      // HOME PAGE CATEGORY KEY
      // --------------------------------------

      const definition =
        categoryDefinitions[
          filter
        ];


      if (definition) {

        return definition.aliases
          .map(normalize)
          .some(
            (alias) =>

              paperCategory ===
                alias ||

              paperCategory.includes(
                alias
              ) ||

              alias.includes(
                paperCategory
              )
          );
      }


      // --------------------------------------
      // NORMAL CATEGORY DROPDOWN
      // --------------------------------------

      return (
        paperCategory ===
        normalize(
          filter
        )
      );
    };


  // ==========================================
  // AUTHOR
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


  // ==========================================
  // DATE
  // ==========================================

  const formatDate =
    (value) => {

      if (!value) {

        return "Date unavailable";
      }


      const date =
        new Date(value);


      if (
        Number.isNaN(
          date.getTime()
        )
      ) {

        return "Date unavailable";
      }


      return date
        .toLocaleDateString(
          "en-IN",
          {
            day:
              "2-digit",

            month:
              "short",

            year:
              "numeric",
          }
        );
    };


  // ==========================================
  // KEYWORDS
  // ==========================================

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


      return String(
        keywords
      )
        .split(",")
        .map(
          (keyword) =>
            keyword.trim()
        )
        .filter(Boolean);
    };


  // ==========================================
  // CATEGORY OPTIONS
  // ==========================================

  const databaseCategories =
    useMemo(() => {

      return [
        ...new Set(
          papers
            .map(
              (paper) =>
                getCategoryName(
                  paper
                )
            )
            .filter(
              (category) =>
                category &&
                category !==
                  "Uncategorized"
            )
        ),
      ].sort();

    }, [
      papers,
    ]);


  // ==========================================
  // YEAR OPTIONS
  // ==========================================

  const years =
    useMemo(() => {

      return [
        ...new Set(
          papers
            .map(
              (paper) =>
                paper.publicationYear
            )
            .filter(Boolean)
        ),
      ].sort(
        (a, b) =>
          Number(b) -
          Number(a)
      );

    }, [
      papers,
    ]);


  // ==========================================
  // CURRENT CATEGORY LABEL
  // ==========================================

  const currentCategoryLabel =
    useMemo(() => {

      if (
        categoryFilter ===
        "ALL"
      ) {

        return "";
      }


      if (
        categoryDefinitions[
          categoryFilter
        ]
      ) {

        return (
          categoryDefinitions[
            categoryFilter
          ].label
        );
      }


      return categoryFilter;

    }, [
      categoryFilter,
    ]);


  // ==========================================
  // FILTER PAPERS
  // ==========================================

  const filteredPapers =
    useMemo(() => {

      let result =
        papers.filter(
          (paper) =>
            matchesCategory(
              paper,
              categoryFilter
            )
        );


      // --------------------------------------
      // YEAR
      // --------------------------------------

      if (
        yearFilter !==
        "ALL"
      ) {

        result =
          result.filter(
            (paper) =>
              String(
                paper.publicationYear
              ) ===
              String(
                yearFilter
              )
          );
      }


      // --------------------------------------
      // SORT
      // --------------------------------------

      result =
        [...result].sort(
          (a, b) => {

            if (
              sortOrder ===
              "OLDEST"
            ) {

              return (
                new Date(
                  a.uploadDate || 0
                ) -
                new Date(
                  b.uploadDate || 0
                )
              );
            }


            if (
              sortOrder ===
              "TITLE"
            ) {

              return String(
                a.title || ""
              ).localeCompare(
                String(
                  b.title || ""
                )
              );
            }


            return (
              new Date(
                b.uploadDate || 0
              ) -
              new Date(
                a.uploadDate || 0
              )
            );
          }
        );


      return result;

    }, [
      papers,
      categoryFilter,
      yearFilter,
      sortOrder,
    ]);


  // ==========================================
  // PAGINATION
  // ==========================================

  const startIndex =
    (
      currentPage - 1
    ) *
    pageSize;


  const displayedPapers =
    filteredPapers.slice(
      startIndex,
      startIndex +
        pageSize
    );


  // ==========================================
  // CATEGORY DROPDOWN CHANGE
  // ==========================================

  const handleCategoryChange =
    (value) => {

      setCategoryFilter(
        value
      );


      setCurrentPage(1);


      if (
        value === "ALL"
      ) {

        const params =
          new URLSearchParams(
            location.search
          );


        params.delete(
          "category"
        );


        navigate(
          `/papers${
            params.toString()
              ? `?${params.toString()}`
              : ""
          }`
        );

        return;
      }


      navigate(
        `/papers?category=${encodeURIComponent(
          value
        )}`
      );
    };


  // ==========================================
  // CLEAR CATEGORY
  // ==========================================

  const clearCategory = () => {

    setCategoryFilter(
      "ALL"
    );


    setYearFilter(
      "ALL"
    );


    setCurrentPage(1);


    navigate(
      "/papers"
    );
  };


  // ==========================================
  // UI
  // ==========================================

  return (

    <div
      className=
        "ss-papers-page"
    >

      {/* =====================================
          HEADING
      ====================================== */}

      <section
        className=
          "ss-page-heading"
      >

        <div>

          <div
            className=
              "ss-section-label"
          >
            RESEARCH REPOSITORY
          </div>


          <h1>

            {
              currentCategoryLabel
                ? `${currentCategoryLabel} Research`
                : "Research Papers"
            }

          </h1>


          <p>

            {
              currentCategoryLabel

                ? `Explore approved publications in ${currentCategoryLabel}.`

                : "Explore approved academic publications by topic, author, category and publication year."
            }

          </p>

        </div>


        {!loading && (

          <div
            className=
              "ss-result-count"
          >

            <strong>
              {
                filteredPapers.length
              }
            </strong>{" "}

            {
              filteredPapers.length ===
              1

                ? "publication"

                : "publications"
            }

          </div>

        )}

      </section>


      {/* =====================================
          ACTIVE CATEGORY
      ====================================== */}

      {currentCategoryLabel && (

        <div
          className=
            "ss-active-category"
        >

          <div>

            <span>
              Viewing
            </span>


            <strong>
              {
                currentCategoryLabel
              }
            </strong>

          </div>


          <Button
            size="small"

            onClick={
              clearCategory
            }
          >
            Clear Category
          </Button>

        </div>

      )}


      {/* =====================================
          TOOLBAR
      ====================================== */}

      <section
        className=
          "ss-paper-toolbar"
      >

        <Input
          allowClear

          placeholder=
            "Quick search papers by title, author, journal or keyword..."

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
            categoryFilter
          }

          onChange={
            handleCategoryChange
          }

          options={[
            {
              value:
                "ALL",

              label:
                "All Categories",
            },


            {
              value:
                "ai",

              label:
                "Artificial Intelligence",
            },


            {
              value:
                "data-science",

              label:
                "Data Science",
            },


            {
              value:
                "networks",

              label:
                "Computer Networks",
            },


            {
              value:
                "cyber-security",

              label:
                "Cyber Security",
            },


            ...databaseCategories
              .filter(
                (databaseCategory) => {

                  const normalized =
                    normalize(
                      databaseCategory
                    );


                  return !Object
                    .values(
                      categoryDefinitions
                    )
                    .some(
                      (definition) =>
                        definition.aliases
                          .map(
                            normalize
                          )
                          .includes(
                            normalized
                          )
                    );
                }
              )
              .map(
                (databaseCategory) => ({

                  value:
                    databaseCategory,

                  label:
                    databaseCategory,
                })
              ),
          ]}
        />


        <Select
          value={
            yearFilter
          }

          onChange={
            setYearFilter
          }

          options={[
            {
              value:
                "ALL",

              label:
                "All Years",
            },

            ...years.map(
              (year) => ({

                value:
                  String(year),

                label:
                  String(year),
              })
            ),
          ]}
        />


        <Select
          value={
            sortOrder
          }

          onChange={
            setSortOrder
          }

          options={[
            {
              value:
                "NEWEST",

              label:
                "Newest First",
            },

            {
              value:
                "OLDEST",

              label:
                "Oldest First",
            },

            {
              value:
                "TITLE",

              label:
                "Title A-Z",
            },
          ]}
        />

      </section>


      {/* =====================================
          LOADING
      ====================================== */}

      {loading && (

        <div
          className=
            "ss-page-loader"
        >

          <Spin
            size="large"
          />


          <span>
            Loading research...
          </span>

        </div>

      )}


      {/* =====================================
          ERROR
      ====================================== */}

      {!loading &&
        error && (

        <div
          className=
            "ss-error-state"
        >

          <Alert
            type="error"

            showIcon

            message=
              "Research repository unavailable"

            description={
              error
            }
          />


          <Button
            onClick={() =>
              fetchPapers(
                searchText
              )
            }
          >
            Retry
          </Button>

        </div>

      )}


      {/* =====================================
          NO RESULTS
      ====================================== */}

      {!loading &&
        !error &&
        filteredPapers.length ===
          0 && (

        <div
          className=
            "ss-empty-state"
        >

          <Empty
            description={
              currentCategoryLabel

                ? `No approved papers are currently available in ${currentCategoryLabel}.`

                : "No research papers match the current filters."
            }
          >

            <Button
              onClick={
                clearCategory
              }
            >
              View All Papers
            </Button>

          </Empty>

        </div>

      )}


      {/* =====================================
          PAPER LIST
      ====================================== */}

      {!loading &&
        !error &&
        displayedPapers.length >
          0 && (

        <>

          <section
            className=
              "ss-paper-list"
          >

            {displayedPapers.map(
              (paper) => {

                const keywords =
                  getKeywords(
                    paper.keywords
                  );


                return (

                  <Card
                    key={
                      paper.id
                    }

                    className=
                      "ss-paper-card"
                  >

                    <div
                      className=
                        "ss-paper-card-layout"
                    >

                      {/* =====================
                          CONTENT
                      ====================== */}

                      <div>

                        <div
                          className=
                            "ss-paper-meta"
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


                          {paper.journal && (

                            <>
                              <span>
                                •
                              </span>


                              <span>
                                {
                                  paper.journal
                                }
                              </span>
                            </>

                          )}

                        </div>


                        {/* TITLE */}

                        <button
                          type="button"

                          className=
                            "ss-paper-title-button"

                          onClick={() =>
                            navigate(
                              `/papers/${paper.id}`
                            )
                          }
                        >
                          {
                            paper.title ||
                            "Untitled Research Paper"
                          }
                        </button>


                        {/* ABSTRACT */}

                        <p
                          className=
                            "ss-paper-abstract"
                        >

                          {
                            paper.abstractText

                              ? (
                                  paper.abstractText
                                    .length >
                                  220

                                    ? `${paper.abstractText.substring(
                                        0,
                                        220
                                      )}...`

                                    : paper.abstractText
                                )

                              : "No abstract available."
                          }

                        </p>


                        {/* AUTHOR */}

                        <div
                          className=
                            "ss-paper-author"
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
                            {
                              formatDate(
                                paper.uploadDate
                              )
                            }
                          </span>


                          {paper.status && (

                            <Tag
                              color={
                                paper.status ===
                                "APPROVED"

                                  ? "green"

                                  : "default"
                              }
                            >
                              {
                                paper.status
                              }
                            </Tag>

                          )}

                        </div>


                        {/* KEYWORDS */}

                        {keywords.length >
                          0 && (

                          <div
                            className=
                              "ss-paper-keywords"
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

                                  <Tag
                                    key={
                                      `${paper.id}-${index}`
                                    }
                                  >
                                    {
                                      keyword
                                    }
                                  </Tag>

                                )
                              )}

                          </div>

                        )}

                      </div>


                      {/* =====================
                          ACTION
                      ====================== */}

                      <div
                        className=
                          "ss-paper-card-side"
                      >

                        <Button
                          type="primary"

                          className=
                            "ss-view-publication-btn"

                          onClick={() =>
                            navigate(
                              `/papers/${paper.id}`
                            )
                          }
                        >
                          View Publication
                        </Button>


                        <span>
                          Version{" "}

                          {
                            paper.version ||
                            "1.0"
                          }
                        </span>

                      </div>

                    </div>

                  </Card>

                );
              }
            )}

          </section>


          {/* =================================
              PAGINATION
          ================================== */}

          {filteredPapers.length >
            pageSize && (

            <div
              className=
                "ss-pagination"
            >

              <Pagination
                current={
                  currentPage
                }

                pageSize={
                  pageSize
                }

                total={
                  filteredPapers.length
                }

                showSizeChanger={
                  false
                }

                onChange={
                  setCurrentPage
                }
              />

            </div>

          )}

        </>

      )}

    </div>
  );
}


export default PaperList;