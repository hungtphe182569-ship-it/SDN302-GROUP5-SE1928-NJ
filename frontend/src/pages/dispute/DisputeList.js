import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const DisputeList = () => {
  const [disputes, setDisputes] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchDisputes = async () => {
      const token = localStorage.getItem("token");
      try {
        const response = await fetch("http://localhost:5000/api/disputes", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (response.ok) {
          const data = await response.json();
          setDisputes(data);
        }
      } catch (error) {
        console.error("Lỗi tải danh sách khiếu nại", error);
      }
    };

    fetchDisputes();
  }, []);

  return (
    <div style={{ maxWidth: "800px", margin: "40px auto", padding: "20px" }}>
      <h2>Danh Sách Khiếu Nại Của Tôi</h2>
      <table
        style={{ width: "100%", borderCollapse: "collapse", marginTop: "20px" }}
      >
        <thead>
          <tr style={{ backgroundColor: "#f4f4f4", textAlign: "left" }}>
            <th style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>
              Thông tin đơn hàng
            </th>
            <th style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>
              Lý do
            </th>
            <th style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>
              Trạng thái
            </th>
            <th style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>
              Hành động
            </th>
          </tr>
        </thead>
        <tbody>
          {disputes.map((d) => (
            <tr key={d._id}>
              <td style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>
                {/* Đã xử lý lỗi Objects are not valid as a React child tại đây */}
                <strong>
                  {d.orderId?.listingTitle || "Đơn hàng không xác định"}
                </strong>{" "}
                <br />
                <span style={{ fontSize: "12px", color: "gray" }}>
                  ID: {d.orderId?._id || d.orderId}
                </span>
              </td>
              <td style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>
                {d.reason}
              </td>
              <td style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>
                <span
                  style={{
                    padding: "5px 10px",
                    borderRadius: "15px",
                    backgroundColor:
                      d.status === "PENDING"
                        ? "#fff3cd"
                        : d.status === "REJECTED"
                          ? "#f8d7da"
                          : "#d4edda",
                    color:
                      d.status === "PENDING"
                        ? "#856404"
                        : d.status === "REJECTED"
                          ? "#721c24"
                          : "#155724",
                    fontWeight: "bold",
                    fontSize: "12px",
                  }}
                >
                  {d.status}
                </span>
              </td>
              <td
                style={{
                  padding: "10px",
                  borderBottom: "1px solid #ddd",
                  textAlign: "center",
                }}
              >
                <button
                  onClick={() => navigate(`/disputes/${d._id}`)}
                  style={{
                    padding: "6px 12px",
                    backgroundColor: "#007bff",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontSize: "12px",
                  }}
                >
                  Xem
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DisputeList;
