import React, {
  useState,
} from "react";

import {
  Alert,
  Button,
  Form,
  Input,
} from "antd";

import {
  useNavigate,
} from "react-router-dom";

import "../styles/scholarstream.css";


const API_BASE =
  "http://localhost:8080";


const Login = () => {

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


  // ==========================================
  // READ BACKEND RESPONSE SAFELY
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
  // FIND TOKEN
  // ==========================================

  const getToken =
    (data) => {

      if (
        typeof data ===
        "string"
      ) {

        return data;
      }


      return (
        data?.token ||
        data?.accessToken ||
        data?.jwt ||
        data?.jwtToken ||
        ""
      );
    };


  // ==========================================
  // FIND ROLE
  // ==========================================

  const getRole =
    (data) => {

      if (
        typeof data?.role ===
        "string"
      ) {

        return data.role;
      }


      if (
        Array.isArray(
          data?.roles
        ) &&
        data.roles.length > 0
      ) {

        const role =
          data.roles[0];


        if (
          typeof role ===
          "string"
        ) {

          return role;
        }


        return (
          role?.authority ||
          role?.name ||
          ""
        );
      }


      if (
        typeof data?.user?.role ===
        "string"
      ) {

        return data.user.role;
      }


      if (
        Array.isArray(
          data?.user?.roles
        ) &&
        data.user.roles.length >
          0
      ) {

        const role =
          data.user.roles[0];


        if (
          typeof role ===
          "string"
        ) {

          return role;
        }


        return (
          role?.authority ||
          role?.name ||
          ""
        );
      }


      return "";
    };


  // ==========================================
  // LOGIN
  // ==========================================

  const handleLogin =
    async (values) => {

      setLoading(true);
      setError("");


      try {

        const response =
          await fetch(
            `${API_BASE}/api/auth/login`,
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body:
                JSON.stringify({
                  username:
                    values.username
                      .trim(),

                  password:
                    values.password,
                }),
            }
          );


        const data =
          await readResponse(
            response
          );


        // ======================================
        // INVALID LOGIN
        // ======================================

        if (
          response.status === 401
        ) {

          throw new Error(
            "Invalid username or password."
          );
        }


        if (
          response.status === 403
        ) {

          throw new Error(
            "Access denied. Please check your account."
          );
        }


        if (!response.ok) {

          const backendMessage =
            typeof data ===
            "object"
              ? (
                  data?.message ||
                  data?.error
                )
              : null;


          throw new Error(
            backendMessage ||
            "Unable to sign in. Please try again."
          );
        }


        // ======================================
        // TOKEN
        // ======================================

        const token =
          getToken(data);


        if (!token) {

          console.error(
            "Login response:",
            data
          );


          throw new Error(
            "Login succeeded but the authentication token was not returned."
          );
        }


        // ======================================
        // BUILD USER DATA
        // ======================================

        const backendUser =
          data?.user &&
          typeof data.user ===
            "object"

            ? data.user

            : (
                typeof data ===
                  "object"

                  ? data

                  : {}
              );


        const role =
          getRole(data);


        const userData = {
          ...backendUser,

          username:
            backendUser
              ?.username ||
            data?.username ||
            values.username
              .trim(),

          token,
        };


        if (
          role &&
          !userData.role
        ) {

          userData.role =
            role;
        }


        // ======================================
        // SAVE LOGIN
        // ======================================

        localStorage.setItem(
          "token",
          token
        );


        localStorage.setItem(
          "user",
          JSON.stringify(
            userData
          )
        );


        if (role) {

          localStorage.setItem(
            "role",
            role
          );
        } else {

          localStorage.removeItem(
            "role"
          );
        }


        // ======================================
        // REFRESH APPLICATION AUTH STATE
        // ======================================

        window.location.href =
          "/";


      } catch (err) {

        console.error(
          "Login error:",
          err
        );


        setError(
          err.message ||
          "Unable to sign in."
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
          "ss-auth-shell"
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
              RESEARCH REPOSITORY
            </div>


            <h1>
              Welcome back to
              your research
              workspace.
            </h1>


            <p>
              Sign in to discover
              academic publications,
              manage your research and
              access the ScholarStream
              tools available for your
              role.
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
                    academic papers.
                  </p>
                </div>
              </div>


              <div>
                <span>
                  02
                </span>

                <div>
                  <strong>
                    Collaborate
                  </strong>

                  <p>
                    Bookmark and discuss
                    research.
                  </p>
                </div>
              </div>


              <div>
                <span>
                  03
                </span>

                <div>
                  <strong>
                    Manage
                  </strong>

                  <p>
                    Access tools based
                    on your assigned
                    role.
                  </p>
                </div>
              </div>

            </div>

          </div>

        </section>


        {/* =====================================
            LOGIN FORM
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
                ACCOUNT ACCESS
              </div>


              <h2>
                Sign in
              </h2>


              <p>
                Enter your ScholarStream
                account credentials.
              </p>

            </div>


            {error && (

              <Alert
                type="error"

                showIcon

                message={
                  error
                }

                className=
                  "ss-auth-alert"
              />

            )}


            <Form
              layout="vertical"

              requiredMark={
                false
              }

              onFinish={
                handleLogin
              }
            >

              <Form.Item
                label="Username"

                name="username"

                rules={[
                  {
                    required: true,

                    message:
                      "Please enter your username.",
                  },
                ]}
              >

                <Input
                  size="large"

                  placeholder=
                    "Enter your username"

                  autoComplete=
                    "username"
                />

              </Form.Item>


              <Form.Item
                label="Password"

                name="password"

                rules={[
                  {
                    required: true,

                    message:
                      "Please enter your password.",
                  },

                  {
                    min: 4,

                    message:
                      "Password is too short.",
                  },
                ]}
              >

                <Input.Password
                  size="large"

                  placeholder=
                    "Enter your password"

                  autoComplete=
                    "current-password"
                />

              </Form.Item>


              <div
                className=
                  "ss-auth-help-row"
              >

                <span>
                  Secure account access
                </span>

              </div>


              <Button
                type="primary"

                htmlType="submit"

                size="large"

                block

                loading={
                  loading
                }

                className=
                  "ss-auth-submit"
              >
                Sign In
              </Button>

            </Form>


            <div
              className=
                "ss-auth-divider"
            >
              <span>
                New to ScholarStream?
              </span>
            </div>


            <Button
              block

              size="large"

              className=
                "ss-auth-secondary"

              onClick={() =>
                navigate(
                  "/register"
                )
              }
            >
              Create an Account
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
};


export default Login;