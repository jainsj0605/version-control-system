import React, { useEffect, useState } from "react";
import HeatMap from "@uiw/react-heat-map";
import axios from "axios";

// Function to generate random baseline activity
const generateActivityData = (startDate, endDate) => {
  const data = [];
  let currentDate = new Date(startDate);
  const end = new Date(endDate);

  while (currentDate <= end) {
    data.push({
      date: currentDate.toISOString().split("T")[0],
      count: 0, // Strictly 0 contributions by default (turns green only for real actions!)
    });
    currentDate.setDate(currentDate.getDate() + 1);
  }

  return data;
};

const HeatMapProfile = ({ userId }) => {
  const [activityData, setActivityData] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const today = new Date();
      const oneYearAgo = new Date();
      oneYearAgo.setFullYear(today.getFullYear() - 1);

      const startDateStr = oneYearAgo.toISOString().split("T")[0];
      const endDateStr = today.toISOString().split("T")[0];
      
      // Generate baseline data
      let baseData = generateActivityData(startDateStr, endDateStr);

      if (userId) {
        try {
          // Fetch user's real repositories to inject actual creation events
          const res = await axios.get(
            `${import.meta.env.VITE_API_BASE_URL || "http://localhost:3002"}/repo/user/${userId}`
          );
          
          if (res.data && res.data.repositories) {
            res.data.repositories.forEach((repo) => {
              if (repo.createdAt) {
                const repoDate = repo.createdAt.split("T")[0];
                // Find this date in our baseline data and boost it to show a high-intensity green!
                const dayIndex = baseData.findIndex((d) => d.date === repoDate);
                if (dayIndex !== -1) {
                  baseData[dayIndex].count = 6; // Max green for repository creation!
                } else {
                  baseData.push({ date: repoDate, count: 6 });
                }
              }
            });
          }
        } catch (err) {
          console.error("Failed to fetch user repositories for heatmap:", err);
        }
      }

      setActivityData(baseData);
    };

    fetchData();
  }, [userId]);

  const getStartDate = () => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 1);
    return d;
  };

  const panelColors = [
    "#161b22", // 0 contributions (empty/black)
    "#0e4429", // Low green
    "#006d32", // Medium green
    "#26a641", // Medium-high green
    "#39d353"  // Bright green (pushed commits)
  ];

  return (
    <div>
      <h4 style={{ color: "#f0f6fc", marginBottom: "15px" }}>Recent Contributions</h4>
      <HeatMap
        className="HeatMapProfile"
        style={{ maxWidth: "700px", color: "white" }}
        value={activityData}
        weekLabels={["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]}
        startDate={getStartDate()}
        rectSize={14}
        space={3}
        rectProps={{
          rx: 2,
        }}
        panelColors={panelColors}
      />
    </div>
  );
};

export default HeatMapProfile;
