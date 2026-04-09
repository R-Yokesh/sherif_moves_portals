import React from "react";


const Upcoming = () => {
  return (
    <>
    <div
      style={{
        height: "80vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#fff7ed",
        padding: "20px",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <h2
          style={{
            fontSize: "32px",
            fontWeight: "600",
            color: "#f97316",
            marginBottom: "10px",
          }}
        >
          Upcoming Soon...
        </h2>

        <p
          style={{
            fontSize: "15px",
            color: "#666",
          }}
        >
          We're working to bring you something.
        </p>
      </div>
    </div>
    </>
  );
};

export default Upcoming;
