import React, {
  useState,
} from "react";

import {
  Button,
  Input,
} from "antd";

import {
  useNavigate,
} from "react-router-dom";

import "../styles/scholarstream.css";


function Home() {

  const navigate =
    useNavigate();


  const [
    search,
    setSearch,
  ] = useState("");


  // ==========================================
  // RESEARCH AREAS
  //
  // categoryKey is sent to PaperList.
  // PaperList maps it to actual DB categories.
  // ==========================================

  const researchAreas = [

    {
      code: "AI",

      title:
        "Artificial Intelligence",

      categoryKey:
        "ai",

      text:
        "Machine learning, deep learning and intelligent systems.",
    },


    {
      code: "DS",

      title:
        "Data Science",

      categoryKey:
        "data-science",

      text:
        "Analytics, statistics, data mining and large-scale data.",
    },


    {
      code: "CN",

      title:
        "Computer Networks",

      categoryKey:
        "networks",

      text:
        "Networking, protocols, communication and distributed systems.",
    },


    {
      code: "CS",

      title:
        "Cyber Security",

      categoryKey:
        "cyber-security",

      text:
        "Security, privacy, authentication and modern cyber threats.",
    },
  ];


  // ==========================================
  // SEARCH
  // ==========================================

  const searchPapers = () => {

    const value =
      search.trim();


    if (!value) {

      navigate(
        "/papers"
      );

      return;
    }


    navigate(
      `/papers?q=${encodeURIComponent(
        value
      )}`
    );
  };


  // ==========================================
  // OPEN CATEGORY
  // ==========================================

  const openResearchArea =
    (area) => {

      navigate(
        `/papers?category=${encodeURIComponent(
          area.categoryKey
        )}`
      );
    };


  return (

    <div
      className=
        "ss-home"
    >

      {/* =====================================
          HERO
      ====================================== */}

      <section
        className=
          "ss-home-hero"
      >

        <div
          className=
            "ss-home-hero-content"
        >

          <div
            className=
              "ss-eyebrow"
          >
            ACADEMIC RESEARCH REPOSITORY
          </div>


          <h1
            className=
              "ss-home-title"
          >
            Research deserves
            <br />

            <span>
              a better place
              to be discovered.
            </span>
          </h1>


          <p
            className=
              "ss-home-subtitle"
          >
            ScholarStream brings
            academic submission,
            review and research
            discovery together in
            one structured and secure
            repository.
          </p>


          {/* =================================
              SEARCH
          ================================== */}

          <div
            className=
              "ss-home-search"
          >

            <Input
              size="large"

              placeholder=
                "Search papers, keywords, authors or topics..."

              value={
                search
              }

              onChange={
                (event) =>
                  setSearch(
                    event.target.value
                  )
              }

              onPressEnter={
                searchPapers
              }
            />


            <Button
              type="primary"

              size="large"

              onClick={
                searchPapers
              }
            >
              Search Research
            </Button>

          </div>


          <div
            className=
              "ss-home-actions"
          >

            <Button
              type="primary"

              onClick={() =>
                navigate(
                  "/papers"
                )
              }
            >
              Explore Repository
            </Button>


            <Button
              className=
                "ss-dark-outline-btn"

              onClick={() =>
                navigate(
                  "/register"
                )
              }
            >
              Create Account
            </Button>

          </div>

        </div>


        {/* =================================
            HERO DOCUMENT
        ================================== */}

        <div
          className=
            "ss-hero-visual"
        >

          <div
            className=
              "ss-hero-document"
          >

            <div
              className=
                "ss-doc-label"
            >
              SCHOLARSTREAM
            </div>


            <div
              className=
                "ss-doc-line ss-doc-line-large"
            />


            <div
              className=
                "ss-doc-line"
            />


            <div
              className=
                "ss-doc-line"
            />


            <div
              className=
                "ss-doc-line ss-doc-line-short"
            />


            <div
              className=
                "ss-doc-tags"
            >

              <span>
                Research
              </span>

              <span>
                Review
              </span>

              <span>
                Publish
              </span>

            </div>

          </div>

        </div>

      </section>


      {/* =====================================
          BENEFITS
      ====================================== */}

      <section
        className=
          "ss-value-strip"
      >

        <div>

          <strong>
            Reviewed
          </strong>

          <span>
            Controlled publishing
          </span>

        </div>


        <div>

          <strong>
            Organized
          </strong>

          <span>
            Structured metadata
          </span>

        </div>


        <div>

          <strong>
            Secure
          </strong>

          <span>
            Role-based access
          </span>

        </div>


        <div>

          <strong>
            Discoverable
          </strong>

          <span>
            Research search
          </span>

        </div>

      </section>


      {/* =====================================
          RESEARCH AREAS
      ====================================== */}

      <section
        className=
          "ss-section"
      >

        <div
          className=
            "ss-section-heading"
        >

          <div
            className=
              "ss-section-label"
          >
            DISCOVER
          </div>


          <h2>
            Explore research
            across disciplines
          </h2>


          <p>
            Browse academic work
            across important computing
            and technology research
            domains.
          </p>

        </div>


        <div
          className=
            "ss-domain-grid"
        >

          {researchAreas.map(
            (area) => (

              <button
                type="button"

                key={
                  area.categoryKey
                }

                className=
                  "ss-domain-card"

                onClick={() =>
                  openResearchArea(
                    area
                  )
                }
              >

                <div
                  className=
                    "ss-domain-code"
                >
                  {
                    area.code
                  }
                </div>


                <h3>
                  {
                    area.title
                  }
                </h3>


                <p>
                  {
                    area.text
                  }
                </p>


                <span
                  className=
                    "ss-domain-link"
                >
                  Explore research →
                </span>

              </button>

            )
          )}

        </div>

      </section>


      {/* =====================================
          WORKFLOW
      ====================================== */}

      <section
        className=
          "ss-section"
      >

        <div
          className=
            "ss-section-heading"
        >

          <div
            className=
              "ss-section-label"
          >
            WORKFLOW
          </div>


          <h2>
            From submission
            to publication
          </h2>

        </div>


        <div
          className=
            "ss-workflow"
        >

          <div
            className=
              "ss-workflow-item"
          >

            <span>
              01
            </span>


            <h3>
              Submit
            </h3>


            <p>
              Authors upload a PDF
              together with structured
              research metadata.
            </p>

          </div>


          <div
            className=
              "ss-workflow-item"
          >

            <span>
              02
            </span>


            <h3>
              Review
            </h3>


            <p>
              Reviewers evaluate
              submissions before they
              become publicly visible.
            </p>

          </div>


          <div
            className=
              "ss-workflow-item"
          >

            <span>
              03
            </span>


            <h3>
              Publish
            </h3>


            <p>
              Approved research becomes
              available for discovery,
              reading and downloading.
            </p>

          </div>

        </div>

      </section>


      {/* =====================================
          CTA
      ====================================== */}

      <section
        className=
          "ss-home-cta"
      >

        <div>

          <div
            className=
              "ss-section-label"
          >
            SCHOLARSTREAM
          </div>


          <h2>
            Discover research
            that matters.
          </h2>


          <p>
            Explore approved academic
            publications in the
            ScholarStream repository.
          </p>

        </div>


        <Button
          type="primary"

          size="large"

          onClick={() =>
            navigate(
              "/papers"
            )
          }
        >
          Browse Papers
        </Button>

      </section>

    </div>
  );
}


export default Home;