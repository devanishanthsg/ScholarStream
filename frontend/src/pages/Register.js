import React, {
  useState,
} from "react";

import {
  Alert,
  Button,
  Form,
  Input,
  Select,
} from "antd";

import {
  useNavigate,
} from "react-router-dom";

import "../styles/scholarstream.css";


const API_BASE =
  "http://localhost:8080";


function Register() {

  const navigate =
    useNavigate();


  const [
    loading,
    setLoading,
  ] = useState(false);


  const [
    error,
    setError,
  ] = useState("");


  const [
    success,
    setSuccess,
  ] = useState("");


  // ==========================================
  // READ RESPONSE SAFELY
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
  // REGISTER
  // ==========================================

  const handleRegister =
    async (values) => {

      setLoading(true);

      setError("");

      setSuccess("");


      try {

        // ======================================
        // PASSWORD CHECK
        // ======================================

        if (
          values.password !==
          values.confirmPassword
        ) {

          throw new Error(
            "Passwords do not match."
          );
        }


        // ======================================
        // REQUEST BODY
        // ======================================

        const registerData = {

          username:
            values.username
              .trim(),

          fullName:
            values.fullName
              .trim(),

          email:
            values.email
              .trim(),

          password:
            values.password,

          // ====================================
          // SELECTED ROLE
          // ====================================

          role:
            values.role,
        };


        console.log(
          "Registration request:",
          {
            ...registerData,

            password:
              "********",
          }
        );


        // ======================================
        // SEND REQUEST
        // ======================================

        const response =
          await fetch(
            `${API_BASE}/api/auth/register`,
            {
              method:
                "POST",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body:
                JSON.stringify(
                  registerData
                ),
            }
          );


        const data =
          await readResponse(
            response
          );


        // ======================================
        // DUPLICATE
        // ======================================

        if (
          response.status ===
          409
        ) {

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
            "Username or email already exists."
          );
        }


        // ======================================
        // VALIDATION
        // ======================================

        if (
          response.status ===
          400
        ) {

          let backendMessage =
            "";


          if (
            typeof data ===
            "string"
          ) {

            backendMessage =
              data;

          } else {

            backendMessage =
              data?.message ||
              data?.error ||
              "";
          }


          throw new Error(
            backendMessage ||
            "Please check your registration information."
          );
        }


        // ======================================
        // OTHER ERRORS
        // ======================================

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
            "Registration failed. Please try again."
          );
        }


        // ======================================
        // SUCCESS
        // ======================================

        setSuccess(
          "Account created successfully. Redirecting to login..."
        );


        setTimeout(
          () => {

            navigate(
              "/login"
            );

          },
          1200
        );


      } catch (err) {

        console.error(
          "Registration error:",
          err
        );


        setError(
          err.message ||
          "Unable to create account."
        );


      } finally {

        setLoading(false);
      }
    };


  return (

    <div
      className=
        "ss-auth-page"
    >

      <div
        className=
          "ss-auth-shell ss-register-shell"
      >

        {/* =====================================
            LEFT SIDE
        ====================================== */}

        <section
          className=
            "ss-auth-intro"
        >

          <button
            type="button"

            className=
              "ss-auth-logo"

            onClick={() =>
              navigate("/")
            }
          >

            <span>
              Scholar
            </span>

            <span>
              Stream
            </span>

          </button>


          <div
            className=
              "ss-auth-intro-content"
          >

            <div
              className=
                "ss-auth-kicker"
            >
              JOIN SCHOLARSTREAM
            </div>


            <h1>
              Create your
              research account.
            </h1>


            <p>
              Join ScholarStream to
              discover approved research,
              participate in academic
              discussions and access
              features assigned to your
              account.
            </p>


            <div
              className=
                "ss-auth-features"
            >

              <div>

                <span>
                  01
                </span>


                <div>

                  <strong>
                    Discover
                  </strong>


                  <p>
                    Search approved
                    academic research.
                  </p>

                </div>

              </div>


              <div>

                <span>
                  02
                </span>


                <div>

                  <strong>
                    Save
                  </strong>


                  <p>
                    Bookmark research
                    papers for later.
                  </p>

                </div>

              </div>


              <div>

                <span>
                  03
                </span>


                <div>

                  <strong>
                    Participate
                  </strong>


                  <p>
                    Join academic
                    discussions.
                  </p>

                </div>

              </div>

            </div>

          </div>

        </section>


        {/* =====================================
            REGISTER FORM
        ====================================== */}

        <section
          className=
            "ss-auth-form-side"
        >

          <div
            className=
              "ss-auth-form-card"
          >

            <div
              className=
                "ss-auth-form-header"
            >

              <div
                className=
                  "ss-section-label"
              >
                CREATE ACCOUNT
              </div>


              <h2>
                Register
              </h2>


              <p>
                Enter your details to
                create a ScholarStream
                account.
              </p>

            </div>


            {/* =================================
                ERROR
            ================================== */}

            {error && (

              <Alert
                type="error"

                showIcon

                title={
                  error
                }

                className=
                  "ss-auth-alert"
              />

            )}


            {/* =================================
                SUCCESS
            ================================== */}

            {success && (

              <Alert
                type="success"

                showIcon

                title={
                  success
                }

                className=
                  "ss-auth-alert ss-register-success"
              />

            )}


            <Form
              layout="vertical"

              requiredMark={
                false
              }

              onFinish={
                handleRegister
              }

              initialValues={{
                role: "USER",
              }}
            >

              {/* =================================
                  FULL NAME
              ================================== */}

              <Form.Item
                label="Full Name"

                name="fullName"

                rules={[
                  {
                    required: true,

                    message:
                      "Please enter your full name.",
                  },

                  {
                    max: 120,

                    message:
                      "Full name cannot exceed 120 characters.",
                  },
                ]}
              >

                <Input
                  size="large"

                  placeholder=
                    "Enter your full name"

                  autoComplete=
                    "name"
                />

              </Form.Item>


              {/* =================================
                  USERNAME
              ================================== */}

              <Form.Item
                label="Username"

                name="username"

                rules={[
                  {
                    required: true,

                    message:
                      "Please enter a username.",
                  },

                  {
                    min: 3,

                    message:
                      "Username must contain at least 3 characters.",
                  },

                  {
                    max: 60,

                    message:
                      "Username cannot exceed 60 characters.",
                  },
                ]}
              >

                <Input
                  size="large"

                  placeholder=
                    "Choose a username"

                  autoComplete=
                    "username"
                />

              </Form.Item>


              {/* =================================
                  EMAIL
              ================================== */}

              <Form.Item
                label="Email Address"

                name="email"

                rules={[
                  {
                    required: true,

                    message:
                      "Please enter your email address.",
                  },

                  {
                    type:
                      "email",

                    message:
                      "Enter a valid email address.",
                  },

                  {
                    max: 120,

                    message:
                      "Email cannot exceed 120 characters.",
                  },
                ]}
              >

                <Input
                  size="large"

                  placeholder=
                    "name@example.com"

                  autoComplete=
                    "email"
                />

              </Form.Item>


              {/* =================================
                  PASSWORD
              ================================== */}

              <Form.Item
                label="Password"

                name="password"

                rules={[
                  {
                    required: true,

                    message:
                      "Please enter a password.",
                  },

                  {
                    min: 6,

                    message:
                      "Password must contain at least 6 characters.",
                  },

                  {
                    max: 100,

                    message:
                      "Password cannot exceed 100 characters.",
                  },
                ]}
              >

                <Input.Password
                  size="large"

                  placeholder=
                    "Create a password"

                  autoComplete=
                    "new-password"
                />

              </Form.Item>


              {/* =================================
                  CONFIRM PASSWORD
              ================================== */}

              <Form.Item
                label="Confirm Password"

                name="confirmPassword"

                dependencies={[
                  "password",
                ]}

                rules={[
                  {
                    required: true,

                    message:
                      "Please confirm your password.",
                  },

                  (
                    {
                      getFieldValue,
                    }
                  ) => ({

                    validator(
                      _,
                      value
                    ) {

                      if (
                        !value ||
                        getFieldValue(
                          "password"
                        ) === value
                      ) {

                        return Promise
                          .resolve();
                      }


                      return Promise
                        .reject(
                          new Error(
                            "Passwords do not match."
                          )
                        );
                    },

                  }),
                ]}
              >

                <Input.Password
                  size="large"

                  placeholder=
                    "Enter password again"

                  autoComplete=
                    "new-password"
                />

              </Form.Item>


              {/* =================================
                  ROLE
              ================================== */}

              <Form.Item
                label="Account Role"

                name="role"

                rules={[
                  {
                    required: true,

                    message:
                      "Please select an account role.",
                  },
                ]}
              >

                <Select
                  size="large"

                  placeholder=
                    "Select account role"

                  options={[
                    {
                      value:
                        "USER",

                      label:
                        "Standard User (Reader)",
                    },

                    {
                      value:
                        "AUTHOR",

                      label:
                        "Author (Submit Papers)",
                    },

                    {
                      value:
                        "REVIEWER",

                      label:
                        "Reviewer (Verify Content)",
                    },

                    {
                      value:
                        "ADMIN",

                      label:
                        "Administrator (System Manager)",
                    },
                  ]}
                />

              </Form.Item>


              {/* =================================
                  ROLE INFORMATION
              ================================== */}

              <div
                className=
                  "ss-register-note"
              >

                <span>
                  Selected account role
                </span>


                <p>
                  Choose the role required
                  for this account. The
                  available features after
                  login depend on the
                  selected role.
                </p>

              </div>


              {/* =================================
                  SUBMIT
              ================================== */}

              <Button
                type="primary"

                htmlType="submit"

                size="large"

                block

                loading={
                  loading
                }

                disabled={
                  Boolean(success)
                }

                className=
                  "ss-auth-submit"
              >
                Create Account
              </Button>

            </Form>


            {/* =================================
                LOGIN
            ================================== */}

            <div
              className=
                "ss-auth-divider"
            >

              <span>
                Already registered?
              </span>

            </div>


            <Button
              block

              size="large"

              className=
                "ss-auth-secondary"

              onClick={() =>
                navigate(
                  "/login"
                )
              }
            >
              Sign In Instead
            </Button>


            <button
              type="button"

              className=
                "ss-auth-back"

              onClick={() =>
                navigate("/")
              }
            >
              ← Back to ScholarStream
            </button>

          </div>

        </section>

      </div>

    </div>
  );
}


export default Register;