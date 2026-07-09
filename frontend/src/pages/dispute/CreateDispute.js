import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

const CreateDispute = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();


  const [reason, setReason] = useState("NOT_AS_DESCRIBED"); // Dùng enum mới
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState([]); // State lưu file ảnh được chọn
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const draftText = localStorage.getItem(`draft_dispute_${orderId}`);
    if (draftText) setDescription(draftText);
  }, [orderId]);

  const handleDescriptionChange = (e) => {
    const text = e.target.value;
    setDescription(text);
    localStorage.setItem(`draft_dispute_${orderId}`, text);
  };

  // Giới hạn chọn tối đa 3 ảnh
  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (selectedFiles.length > 3) {
      alert("Bạn chỉ được tải lên tối đa 3 ảnh minh chứng.");
      return;
    }
    setFiles(selectedFiles);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage("Đang xử lý tải ảnh lên...");
    
    const token = localStorage.getItem("token");
    let uploadedImageUrls = [];

    try {
      // BƯỚC 1: Gửi ảnh lên API Upload (Nếu có ảnh)
      if (files.length > 0) {
        const formData = new FormData();
        files.forEach(file => formData.append("images", file)); // "images" là key upload bên Backend

        const uploadRes = await fetch("http://localhost:5000/api/upload/images", {
          method: "POST",
          headers: { "Authorization": `Bearer ${token}` }, // Bỏ Content-Type để trình duyệt tự set multipart/form-data
          body: formData
        });

        if (!uploadRes.ok) throw new Error("Lỗi tải ảnh lên");
        
        const uploadData = await uploadRes.json();
        // Giả sử API upload của nhóm trả về mảng các URL trong biến imageUrls
        uploadedImageUrls = uploadData.imageUrls || []; 
      }

      // BƯỚC 2: Gửi thông tin Dispute kèm URL ảnh
      setMessage("Đang gửi khiếu nại...");
      const response = await fetch("http://localhost:5000/api/disputes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          orderId: orderId,
          reason,
          description,
          evidenceImages: uploadedImageUrls // Mảng URL ảnh vừa lấy được
        })
      });

      if (response.ok) {
        localStorage.removeItem(`draft_dispute_${orderId}`);
        alert("Gửi khiếu nại thành công!");
        navigate("/disputes/my");
      } else {
        const errorData = await response.json();
        setMessage(`Lỗi: ${errorData.message}`);
      }
    } catch (error) {
      setMessage(`Lỗi: ${error.message || "Không thể kết nối đến server"}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: "500px", margin: "40px auto", padding: "20px", border: "1px solid #ccc", borderRadius: "8px" }}>
      <h2>Gửi Khiếu Nại Đơn Hàng</h2>
      <p style={{ color: "#666", fontSize: "14px" }}>Mã đơn: <strong>{orderId}</strong></p>
      
      {message && <div style={{ marginBottom: "15px", color: message.includes("Lỗi") ? "red" : "#0056b3", fontWeight: "bold" }}>{message}</div>}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "15px" }}>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>Lý do khiếu nại:</label>
          <select 
            value={reason} 
            onChange={(e) => setReason(e.target.value)}
            style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
          >
            <option value="NOT_AS_DESCRIBED">Không đúng mô tả</option>
            <option value="NOT_RECEIVED">Chưa nhận được hàng</option>
            <option value="DAMAGED">Hàng bị hư hỏng</option>
            <option value="MISSING_PARTS">Thiếu phụ kiện</option>
            <option value="OTHER">Lý do khác</option>
          </select>
        </div>
        
        <div style={{ marginBottom: "15px" }}>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>Mô tả chi tiết:</label>
          <textarea
            rows="5"
            placeholder="Mô tả chi tiết vấn đề của bạn..."
            value={description}
            onChange={handleDescriptionChange}
            required
            style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
          />
        </div>

{/* Khu vực Upload Ảnh */}
        <div style={{ marginBottom: "20px", padding: "10px", backgroundColor: "#f9f9f9", border: "1px dashed #ccc", borderRadius: "4px" }}>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>Ảnh minh chứng (Tối đa 3 ảnh):</label>
          <input 
            type="file" 
            multiple 
            accept="image/*"
            onChange={handleFileChange}
            style={{ width: "100%" }}
          />
          
          {/* HIỂN THỊ ẢNH XEM TRƯỚC (PREVIEW) */}
          {files.length > 0 && (
            <div style={{ display: "flex", gap: "10px", marginTop: "15px", flexWrap: "wrap" }}>
              {files.map((file, idx) => (
                <div key={idx} style={{ position: "relative" }}>
                  <img 
                    src={URL.createObjectURL(file)} 
                    alt={`preview-${idx}`} 
                    style={{ 
                      objectFit: "cover", 
                      borderRadius: "4px", 
                      border: "1px solid #ddd" 
                    }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
        
        <button 
          type="submit" 
          disabled={isSubmitting}
          style={{ padding: "10px 20px", backgroundColor: isSubmitting ? "#ccc" : "#d9534f", color: "white", border: "none", borderRadius: "4px", cursor: isSubmitting ? "not-allowed" : "pointer", fontWeight: "bold", width: "100%" }}
        >
          {isSubmitting ? "Đang xử lý..." : "Xác nhận Gửi"}
        </button>
      </form>
    </div>
  );
};

export default CreateDispute;