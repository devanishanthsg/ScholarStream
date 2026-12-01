import React from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import MainLayout from "./layout/MainLayout";
import ProtectedRoute from "./components/ProtectedRoute";

// Public pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import PaperList from "./pages/PaperList";
import PaperDetails from "./pages/PaperDetails";

// Logged-in user
import Profile from "./pages/Profile";

// Author
import UploadPaper from "./pages/UploadPaper";
import MyPapers from "./pages/MyPapers";
import EditPaper from "./pages/EditPaper";

// Reviewer
import ReviewDashboard from "./pages/ReviewDashboard";

// Admin
import AdminDashboard from "./pages/AdminDashboard";


function App() {

  return (

    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >

      <Routes>

        {/* =========================================
            MAIN APPLICATION LAYOUT
        ========================================== */}

        <Route
          element={<MainLayout />}
        >

          {/* =====================================
              PUBLIC ROUTES
          ====================================== */}

          <Route
            index
            element={<Home />}
          />


          <Route
            path="login"
            element={<Login />}
          />


          <Route
            path="register"
            element={<Register />}
          />


          <Route
            path="papers"
            element={<PaperList />}
          />


          <Route
            path="papers/:id"
            element={<PaperDetails />}
          />


          {/* =====================================
              ANY LOGGED-IN USER
          ====================================== */}

          <Route
            element={
              <ProtectedRoute />
            }
          >

            <Route
              path="profile"
              element={<Profile />}
            />

          </Route>


          {/* =====================================
              AUTHOR ONLY

              USER      ❌
              AUTHOR    ✅
              REVIEWER  ❌
              ADMIN     ❌
          ====================================== */}

          <Route
            element={
              <ProtectedRoute
                roles={[
                  "ROLE_AUTHOR",
                ]}
              />
            }
          >

            <Route
              path="upload"
              element={<UploadPaper />}
            />


            <Route
              path="my-papers"
              element={<MyPapers />}
            />


            <Route
              path="papers/:id/edit"
              element={<EditPaper />}
            />

          </Route>


          {/* =====================================
              REVIEWER ONLY

              USER      ❌
              AUTHOR    ❌
              REVIEWER  ✅
              ADMIN     ❌
          ====================================== */}

          <Route
            element={
              <ProtectedRoute
                roles={[
                  "ROLE_REVIEWER",
                ]}
              />
            }
          >

            <Route
              path="reviewer"
              element={
                <ReviewDashboard />
              }
            />

          </Route>


          {/* =====================================
              ADMIN ONLY

              USER      ❌
              AUTHOR    ❌
              REVIEWER  ❌
              ADMIN     ✅
          ====================================== */}

          <Route
            element={
              <ProtectedRoute
                roles={[
                  "ROLE_ADMIN",
                ]}
              />
            }
          >

            <Route
              path="admin"
              element={
                <AdminDashboard />
              }
            />

          </Route>


          {/* =====================================
              UNKNOWN ROUTE
          ====================================== */}

          <Route
            path="*"
            element={
              <Navigate
                to="/"
                replace
              />
            }
          />

        </Route>

      </Routes>

    </BrowserRouter>
  );
}


export default App;