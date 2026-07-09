import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

const DisputeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [dispute, setDispute] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // State lưu nội dung phản hồi của Seller
  const [responseMessage, setResponseMessage] = useState("");

  // Lấy role từ localStorage (nếu nhóm bạn lưu key khác thì đổi lại cho khớp)
  // Ví dụ: const userRole = localStorage.getItem("role") || "buyer";
  const userRole = localStorage.getItem("userRole") || "seller"; // Tạm để "seller" để bạn test nút bấm

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const fetchDetail = async () => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(`http://localhost:5000/api/disputes/${id}`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setDispute(data);
      }
    } catch (error) {
      console.error("Lỗi:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (newStatus) => {
    // Bắt buộc Seller phải nhập phản hồi thì mới cho duyệt/từ chối
    if (!responseMessage.trim()) {
      alert("Vui lòng nhập nội dung phản hồi trước khi xác nhận!");
      return;
    }

    const token = localStorage.getItem("token");
    try {
      const response = await fetch(`http://localhost:5000/api/disputes/${id}`, {
        method: "PATCH",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}` 
        },
        body: JSON.stringify({ 
          status: newStatus,
          sellerResponse: responseMessage // Gửi kèm nội dung phản hồi xuống Backend
        })
      });
      if (response.ok) {
        alert("Đã xử lý khiếu nại!");
        setResponseMessage(""); // Xóa trắng ô nhập
        fetchDetail(); // Load lại data để hiển thị cập nhật mới nhất
      }
    } catch (error) {
      alert("Lỗi cập nhật!");
    }
  };

  if (loading) return <div style={{ textAlign: "center", marginTop: "50px" }}>Đang tải...</div>;
  if (!dispute) return <div style={{ textAlign: "center", marginTop: "50px" }}>Không tìm thấy dữ liệu!</div>;

  return (
    <div style={{ maxWidth: "600px", margin: "40px auto", padding: "20px", border: "1px solid #ccc", borderRadius: "8px" }}>
      <button 
        onClick={() => navigate("/disputes/my")}
        style={{ marginBottom: "20px", padding: "5px 15px", cursor: "pointer", background: "#f4f4f4", border: "1px solid #ddd", borderRadius: "4px" }}
      >
        ← Quay lại
      </button>

      <h2 style={{ borderBottom: "1px solid #eee", paddingBottom: "10px" }}>Chi Tiết Khiếu Nại</h2>
      
      {/* THÔNG TIN TỪ NGƯỜI MUA (Ai cũng thấy) */}
      <div style={{ marginTop: "20px", lineHeight: "1.8" }}>
        <p><strong>Trạng thái: </strong> 
          <span style={{ 
            padding: "4px 8px", borderRadius: "12px", fontSize: "14px", fontWeight: "bold",
            backgroundColor: dispute.status === "PENDING" ? "#fff3cd" : dispute.status === "REJECTED" ? "#f8d7da" : "#d4edda",
            color: dispute.status === "PENDING" ? "#856404" : dispute.status === "REJECTED" ? "#721c24" : "#155724"
          }}>
            {dispute.status}
          </span>
        </p>
        <p><strong>Lý do:</strong> {dispute.reason}</p>
        <div style={{ padding: "10px", backgroundColor: "#f9f9f9", borderRadius: "5px", border: "1px solid #eee" }}>
          <strong>Mô tả của người mua:</strong>
          <p style={{ margin: "5px 0 0", whiteSpace: "pre-wrap" }}>{dispute.description}</p>
        </div>

        {/* THÊM MỚI: HIỂN THỊ ẢNH MINH CHỨNG */}
        {dispute.evidenceImages && dispute.evidenceImages.length > 0 && (
          <div style={{ marginTop: "15px", padding: "10px", backgroundColor: "#f9f9f9", borderRadius: "5px", border: "1px solid #eee" }}>
            <strong>Ảnh minh chứng đính kèm:</strong>
            <div style={{ display: "flex", gap: "10px", marginTop: "10px", flexWrap: "wrap" }}>
              {dispute.evidenceImages.map((imgUrl, idx) => (
                <a key={idx} href={imgUrl} target="_blank" rel="noopener noreferrer" title="Click để xem ảnh lớn">
                  <img 
                    src={imgUrl} 
                    alt={`evidence-${idx}`} 
                    style={{ 
                      width: "100px", 
                      height: "100px", 
                      objectFit: "cover", 
                      borderRadius: "4px", 
                      border: "1px solid #ccc",
                      cursor: "zoom-in"
                    }}
                  />
                </a>
              ))}
            </div>
          </div>
        )}
        
      </div>

      {/* HIỂN THỊ PHẢN HỒI CỦA SELLER (Nếu đã xử lý xong) */}
      {dispute.sellerResponse && (
        <div style={{ marginTop: "15px", padding: "10px", backgroundColor: "#e9f7ef", borderRadius: "5px", border: "1px solid #c3e6cb", color: "#155724" }}>
          <strong>Phản hồi từ Người bán:</strong>
          <p style={{ margin: "5px 0 0", whiteSpace: "pre-wrap" }}>{dispute.sellerResponse}</p>
        </div>
      )}

      {/* KHU VỰC THAO TÁC (Chỉ hiện cho Seller và khi đơn đang PENDING) */}
      {userRole === "seller" && dispute.status === "PENDING" && (
        <div style={{ marginTop: "25px", padding: "15px", border: "1px dashed #ccc", borderRadius: "5px", backgroundColor: "#fdfdfd" }}>
          <h4 style={{ margin: "0 0 10px 0", color: "#333" }}>Xử lý khiếu nại (Dành cho Người bán)</h4>
          
          <textarea
            rows="3"
            placeholder="Nhập nội dung phản hồi của bạn cho người mua..."
            value={responseMessage}
            onChange={(e) => setResponseMessage(e.target.value)}
            style={{ width: "100%", padding: "10px", marginBottom: "10px", borderRadius: "4px", border: "1px solid #ccc" }}
          />
          
          <div style={{ display: "flex", gap: "10px" }}>
            <button 
              onClick={() => updateStatus("RESOLVED")} 
              style={{ flex: 1, padding: "10px", backgroundColor: "#28a745", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontWeight: "bold" }}
            >
              Chấp nhận (Giải quyết)
            </button>
            <button 
              onClick={() => updateStatus("REJECTED")} 
              style={{ flex: 1, padding: "10px", backgroundColor: "#dc3545", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontWeight: "bold" }}
            >
              Từ chối khiếu nại
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DisputeDetail;