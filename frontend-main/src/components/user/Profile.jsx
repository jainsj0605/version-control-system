import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import "./profile.css";
import Navbar from "../Navbar";
import { UnderlineNav } from "@primer/react";
import { BookIcon, RepoIcon } from "@primer/octicons-react";
import HeatMapProfile from "./HeatMap";
import { useAuth } from "../../authContext";

const Profile = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [userDetails, setUserDetails] = useState({ username: "username", email: "email" });
  const { setCurrentUser } = useAuth();
  
  const loggedInUserId = localStorage.getItem("userId");
  const userId = id || loggedInUserId;
  const isOwnProfile = !id || id === loggedInUserId;

  // Edit Profile States
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editUsername, setEditUsername] = useState("");
  const [editEmail, setEditEmail] = useState("");

  useEffect(() => {
    const fetchUserDetails = async () => {
      if (userId) {
        try {
          const response = await axios.get(
            `${import.meta.env.VITE_API_BASE_URL || "http://localhost:3002"}/userProfile/${userId}`
          );
          setUserDetails(response.data);
        } catch (err) {
          console.error("Cannot fetch user details: ", err);
        }
      }
    };
    fetchUserDetails();
  }, [userId]);

  // Sync edit states when userDetails updates
  useEffect(() => {
    if (userDetails) {
      setEditUsername(userDetails.username || "");
      setEditEmail(userDetails.email || "");
    }
  }, [userDetails]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL || "http://localhost:3002"}/updateProfile/${userId}`,
        {
          username: editUsername,
          email: editEmail
        }
      );
      setUserDetails(response.data.user || { ...userDetails, username: editUsername, email: editEmail });
      alert("Profile updated successfully!");
      setIsEditingProfile(false);
    } catch (err) {
      console.error("Failed to update profile:", err);
      alert("Failed to update profile. Make sure the username/email is not already taken.");
    }
  };

  return (
    <>
      <Navbar />
      <UnderlineNav aria-label="Repository">
        <UnderlineNav.Item
          aria-current="page"
          icon={BookIcon}
          sx={{
            backgroundColor: "transparent",
            color: "white",
            "&:hover": {
              textDecoration: "underline",
              color: "white",
            },
          }}
        >
          Overview
        </UnderlineNav.Item>

        <UnderlineNav.Item
          onClick={() => navigate("/")}
          icon={RepoIcon}
          sx={{
            backgroundColor: "transparent",
            color: "whitesmoke",
            "&:hover": {
              textDecoration: "underline",
              color: "white",
            },
          }}
        >
          Repositories
        </UnderlineNav.Item>
      </UnderlineNav>

      <button
        onClick={() => {
          localStorage.removeItem("token");
          localStorage.removeItem("userId");
          setCurrentUser(null);
          window.location.href = "/auth";
        }}
        style={{ position: "fixed", bottom: "50px", right: "50px" }}
        id="logout"
      >
        Logout
      </button>

      <div className="profile-page-wrapper">
        <div className="user-profile-section">
          <div className="profile-image"></div>

          {isEditingProfile ? (
            <form onSubmit={handleSaveProfile} className="edit-profile-form" style={{ display: "flex", flexDirection: "column", gap: "12px", width: "100%" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <label style={{ fontSize: "12px", color: "#8b949e", fontWeight: "600" }}>Username</label>
                <input
                  type="text"
                  value={editUsername}
                  onChange={(e) => setEditUsername(e.target.value)}
                  style={{ backgroundColor: "#0d1117", border: "1px solid #30363d", color: "#c9d1d9", padding: "8px 10px", borderRadius: "6px", fontSize: "14px", outline: "none" }}
                  required
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <label style={{ fontSize: "12px", color: "#8b949e", fontWeight: "600" }}>Email</label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  style={{ backgroundColor: "#0d1117", border: "1px solid #30363d", color: "#c9d1d9", padding: "8px 10px", borderRadius: "6px", fontSize: "14px", outline: "none" }}
                  required
                />
              </div>
              <div style={{ display: "flex", gap: "10px", marginTop: "5px" }}>
                <button type="submit" className="follow-btn" style={{ backgroundColor: "#238636", color: "#ffffff", border: "none", padding: "6px 12px", flex: 1, cursor: "pointer" }}>Save</button>
                <button type="button" className="follow-btn" onClick={() => setIsEditingProfile(false)} style={{ backgroundColor: "#21262d", border: "1px solid #30363d", color: "#c9d1d9", padding: "6px 12px", flex: 1, cursor: "pointer" }}>Cancel</button>
              </div>
            </form>
          ) : (
            <>
              <div className="name">
                <h3>{userDetails.username}</h3>
                <p style={{ color: "#8b949e", fontSize: "14px", margin: "4px 0 0 0" }}>{userDetails.email}</p>
              </div>

              {isOwnProfile ? (
                <button
                  className="follow-btn"
                  onClick={() => setIsEditingProfile(true)}
                  style={{
                    backgroundColor: "#21262d",
                    border: "1px solid #30363d",
                    color: "#c9d1d9",
                    cursor: "pointer",
                  }}
                >
                  Edit Profile
                </button>
              ) : (
                <button className="follow-btn">Follow</button>
              )}
            </>
          )}

          <div className="follower" style={{ marginTop: "15px" }}>
            <p>0 Followers</p>
            <p>0 Following</p>
          </div>
        </div>

        <div className="heat-map-section">
          <HeatMapProfile userId={userId} />
        </div>
      </div>
    </>
  );
};

export default Profile;
