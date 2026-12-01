import React from "react";

import {
  Button,
  Layout,
} from "antd";

import {
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  useSelector,
} from "react-redux";

import "../styles/scholarstream.css";


const {
  Header,
  Content,
} = Layout;


const MainLayout = () => {

  const navigate = useNavigate();
  const location = useLocation();

  const authState =
    useSelector(
      (state) =>
        state?.auth
    ) || {};


  const reduxUser =
    authState.user || null;


  const reduxLoggedIn =
    Boolean(
      authState.isLoggedIn
    );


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
      "Unable to read user:",
      error
    );
  }


  const currentUser =
    reduxUser || storedUser;


  const token =
    localStorage.getItem(
      "token"
    );


  const loggedIn =
    Boolean(
      reduxLoggedIn ||
      token ||
      currentUser
    );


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


  const navItems = [

    {
      name: "Home",
      path: "/",
    },

    {
      name: "Papers",
      path: "/papers",
    },

    ...(isAuthor
      ? [
          {
            name: "Upload",
            path: "/upload",
          },

          {
            name: "My Papers",
            path: "/my-papers",
          },
        ]
      : []),

    ...(isReviewer
      ? [
          {
            name: "Review",
            path: "/reviewer",
          },
        ]
      : []),

    ...(isAdmin
      ? [
          {
            name: "Admin",
            path: "/admin",
          },
        ]
      : []),
  ];


  const isActive =
    (path) => {

      const pathname =
        location.pathname;


      if (path === "/") {
        return pathname === "/";
      }


      if (
        path === "/papers"
      ) {

        return (
          pathname === "/papers" ||
          (
            pathname.startsWith(
              "/papers/"
            ) &&
            !pathname.includes(
              "/edit"
            )
          )
        );
      }


      if (
        path === "/my-papers"
      ) {

        return (
          pathname ===
            "/my-papers" ||
          pathname.includes(
            "/edit"
          )
        );
      }


      return pathname
        .startsWith(path);
    };


  const getRoleInfo = () => {

    if (isAdmin) {

      return {
        name: "ADMIN",
        symbol: "◆",
        className:
          "role-admin",
      };
    }


    if (isReviewer) {

      return {
        name: "REVIEWER",
        symbol: "✓",
        className:
          "role-reviewer",
      };
    }


    if (isAuthor) {

      return {
        name: "AUTHOR",
        symbol: "✎",
        className:
          "role-author",
      };
    }


    return {
      name: "USER",
      symbol: "●",
      className:
        "role-user",
    };
  };


  const roleInfo =
    getRoleInfo();


  const displayName =
    currentUser?.username ||
    currentUser?.fullName ||
    "User";


  const handleLogout = () => {

    localStorage.removeItem(
      "user"
    );

    localStorage.removeItem(
      "token"
    );

    localStorage.removeItem(
      "role"
    );


    window.location.href =
      "/login";
  };


  return (

    <Layout
      className=
        "ss-app-layout"
    >

      <Header
        className=
          "ss-navbar"
      >

        <div
          className=
            "ss-brand"

          onClick={() =>
            navigate("/")
          }
        >
          <span>
            Scholar
          </span>

          <span
            className=
              "ss-brand-accent"
          >
            Stream
          </span>
        </div>


        <nav
          className=
            "ss-navigation"
        >

          {navItems.map(
            (item) => (

              <button
                type="button"

                key={
                  item.path
                }

                className={
                  isActive(
                    item.path
                  )
                    ? "ss-nav-item active"
                    : "ss-nav-item"
                }

                onClick={() =>
                  navigate(
                    item.path
                  )
                }
              >
                {item.name}
              </button>

            )
          )}

        </nav>


        <div
          className=
            "ss-navbar-right"
        >

          {!loggedIn ? (

            <>

              <Button
                type="text"

                className=
                  "ss-login-btn"

                onClick={() =>
                  navigate(
                    "/login"
                  )
                }
              >
                Login
              </Button>


              <Button
                type="primary"

                onClick={() =>
                  navigate(
                    "/register"
                  )
                }
              >
                Register
              </Button>

            </>

          ) : (

            <>

              <div
                className={
                  `ss-role-badge ${roleInfo.className}`
                }
              >
                <span>
                  {
                    roleInfo.symbol
                  }
                </span>

                <span>
                  {
                    roleInfo.name
                  }
                </span>
              </div>


              <button
                type="button"

                className=
                  "ss-user-button"

                onClick={() =>
                  navigate(
                    "/profile"
                  )
                }
              >
                {displayName}
              </button>


              <Button
                danger

                size="small"

                onClick={
                  handleLogout
                }
              >
                Logout
              </Button>

            </>

          )}

        </div>

      </Header>


      <Content
        className=
          "ss-content"
      >
        <Outlet />
      </Content>

    </Layout>
  );
};


export default MainLayout;