import React from "react";

import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import {
  useSelector,
} from "react-redux";


const ProtectedRoute = ({
  roles = [],
}) => {

  const location =
    useLocation();


  // ==========================================
  // REDUX AUTH
  // ==========================================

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


  // ==========================================
  // LOCAL STORAGE USER
  // ==========================================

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
      "Unable to read stored user:",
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
      reduxLoggedIn ||
      token ||
      currentUser
    );


  // ==========================================
  // EXTRACT USER ROLES
  // ==========================================

  const getUserRoles = () => {

    const userRoles = [];


    // ------------------------------------------
    // SINGLE ROLE
    // ------------------------------------------

    if (
      typeof currentUser?.role ===
      "string"
    ) {

      userRoles.push(
        currentUser.role
      );
    }


    // ------------------------------------------
    // ROLE ARRAY
    // ------------------------------------------

    if (
      Array.isArray(
        currentUser?.roles
      )
    ) {

      currentUser.roles.forEach(
        (role) => {

          // Example:
          // "ROLE_AUTHOR"

          if (
            typeof role ===
            "string"
          ) {

            userRoles.push(
              role
            );

            return;
          }


          // Example:
          // {
          //   authority: "ROLE_AUTHOR"
          // }

          if (
            role?.authority
          ) {

            userRoles.push(
              role.authority
            );

            return;
          }


          // Example:
          // {
          //   name: "ROLE_AUTHOR"
          // }

          if (
            role?.name
          ) {

            userRoles.push(
              role.name
            );
          }
        }
      );
    }


    // ------------------------------------------
    // LOCAL STORAGE ROLE
    // ------------------------------------------

    const storedRole =
      localStorage.getItem(
        "role"
      );


    if (
      storedRole &&
      !userRoles.includes(
        storedRole
      )
    ) {

      userRoles.push(
        storedRole
      );
    }


    return [
      ...new Set(
        userRoles
      ),
    ];
  };


  const userRoles =
    getUserRoles();


  // ==========================================
  // NOT LOGGED IN
  // ==========================================

  if (!loggedIn) {

    return (

      <Navigate
        to="/login"

        replace

        state={{
          from:
            location.pathname,
        }}
      />
    );
  }


  // ==========================================
  // LOGIN ONLY ROUTE
  // Example:
  // /profile
  // ==========================================

  if (
    !roles ||
    roles.length === 0
  ) {

    return <Outlet />;
  }


  // ==========================================
  // ROLE CHECK
  // ==========================================

  const hasRequiredRole =
    roles.some(
      (requiredRole) =>
        userRoles.includes(
          requiredRole
        )
    );


  // ==========================================
  // ACCESS DENIED
  // ==========================================

  if (
    !hasRequiredRole
  ) {

    console.warn(
      "Protected route blocked.",
      {
        path:
          location.pathname,

        requiredRoles:
          roles,

        userRoles,
      }
    );


    return (

      <Navigate
        to="/"

        replace
      />
    );
  }


  // ==========================================
  // ACCESS ALLOWED
  // ==========================================

  return <Outlet />;
};


export default ProtectedRoute;