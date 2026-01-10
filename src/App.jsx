import { useEffect, useState, useRef } from "react";
import { api } from "./api";
import "./App.css";

function App() {
  const [todos, setTodos] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState("");

  // Loading states
  const [isLoading, setIsLoading] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [savingId, setSavingId] = useState(null);

  // Error state
  const [error, setError] = useState(null);

  // CORS Test states
  const [corsData, setCorsData] = useState(null);
  const [corsLoading, setCorsLoading] = useState(false);
  const [corsError, setCorsError] = useState(null);

  // Ref for input focus
  const inputRef = useRef(null);

  // Test CORS
  const callApiF8 = async () => {
    const urlF8 =
      "/bypass-cors?url=https://api-gateway.fullstack.edu.vn/api/analytics";

    setCorsLoading(true);
    setCorsError(null);

    try {
      const { data } = await api.get(urlF8);
      console.log("CORS data:", data);
      setCorsData(data);
    } catch (error) {
      console.error("CORS test error:", error);
      setCorsError(error.message || "Không thể kết nối API");
    } finally {
      setCorsLoading(false);
    }
  };

  useEffect(() => {
    callApiF8();
  }, []);

  // Fetch todos
  const fetchTodos = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await api.get("/api/tasks");
      setTodos(result.data);
    } catch (error) {
      console.error("Lỗi khi tải danh sách:", error);
      setError("Không thể tải danh sách công việc. Vui lòng thử lại!");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  // CREATE - Thêm todo mới
  const handleAdd = async () => {
    if (inputValue.trim() === "") return;

    const newTodo = {
      title: inputValue,
    };

    setIsAdding(true);
    setError(null);

    try {
      await api.post("/api/tasks", newTodo);
      setInputValue("");
      await fetchTodos();

      // Focus vào input sau khi thêm thành công
      setTimeout(() => {
        inputRef.current?.focus();
      }, 0);
    } catch (error) {
      console.error("Lỗi khi thêm công việc:", error);
      setError("Không thể thêm công việc. Vui lòng thử lại!");
    } finally {
      setIsAdding(false);
    }
  };

  // UPDATE - Cập nhật trạng thái hoàn thành
  const handleToggle = async (id) => {
    const taskEditing = todos.find((todo) => todo.id === id);
    if (!taskEditing) return;

    const newStatus = {
      isCompleted: !taskEditing.isCompleted,
    };

    setTogglingId(id);
    setError(null);

    try {
      await api.put(`/api/tasks/${id}`, newStatus);
      await fetchTodos();
    } catch (error) {
      console.error("Lỗi khi cập nhật trạng thái:", error);
      setError("Không thể cập nhật trạng thái. Vui lòng thử lại!");
    } finally {
      setTogglingId(null);
    }
  };

  // UPDATE - Bắt đầu chỉnh sửa
  const handleStartEdit = (todo) => {
    setEditingId(todo.id);
    setEditValue(todo.title);
    setError(null);
  };

  // UPDATE - Lưu chỉnh sửa
  const handleSaveEdit = async (id) => {
    if (editValue.trim() === "") {
      setError("Tên công việc không được để trống!");
      return;
    }

    const newTask = {
      title: editValue,
    };

    setSavingId(id);
    setError(null);

    try {
      await api.put(`/api/tasks/${id}`, newTask);
      await fetchTodos();
      setEditingId(null);
      setEditValue("");
    } catch (error) {
      console.error("Lỗi khi cập nhật công việc:", error);
      setError("Không thể cập nhật công việc. Vui lòng thử lại!");
    } finally {
      setSavingId(null);
    }
  };

  // UPDATE - Hủy chỉnh sửa
  const handleCancelEdit = () => {
    setEditingId(null);
    setEditValue("");
    setError(null);
  };

  // DELETE - Xóa todo
  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa công việc này?")) return;

    setDeletingId(id);
    setError(null);

    try {
      await api.delete(`/api/tasks/${id}`);
      await fetchTodos();
    } catch (error) {
      console.error("Lỗi khi xóa công việc:", error);
      setError("Không thể xóa công việc. Vui lòng thử lại!");
    } finally {
      setDeletingId(null);
    }
  };

  // Thống kê
  const totalTodos = todos.length;
  const completedTodos = todos.filter((todo) => todo.isCompleted).length;

  return (
    <div className="app">
      <div className="container">
        <h1 className="title">📝 Quản Lý Công Việc</h1>

        <div className="stats">
          <div className="stat-item">
            <span className="stat-label">Tổng số:</span>
            <span className="stat-value">{totalTodos}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Hoàn thành:</span>
            <span className="stat-value">{completedTodos}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Còn lại:</span>
            <span className="stat-value">{totalTodos - completedTodos}</span>
          </div>
        </div>

        {/* Hiển thị lỗi */}
        {error && (
          <div className="error-message">
            <span>⚠️ {error}</span>
            <button onClick={() => setError(null)} className="error-close">
              ✕
            </button>
          </div>
        )}

        {/* Form thêm todo mới */}
        <div className="add-form">
          <input
            ref={inputRef}
            type="text"
            className="input"
            placeholder="Nhập công việc mới..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && !isAdding && handleAdd()}
            disabled={isAdding}
          />
          <button
            className="btn btn-add"
            onClick={handleAdd}
            disabled={isAdding || !inputValue.trim()}
          >
            {isAdding ? "Đang thêm..." : "Thêm"}
          </button>
        </div>

        {/* Danh sách todos */}
        <div className="todo-list">
          {isLoading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Đang tải danh sách...</p>
            </div>
          ) : todos.length === 0 ? (
            <div className="empty-state">
              <p>Chưa có công việc nào. Hãy thêm công việc mới!</p>
            </div>
          ) : (
            todos.map((todo) => (
              <div
                key={todo.id}
                className={`todo-item ${todo.isCompleted ? "completed" : ""} ${
                  deletingId === todo.id ? "deleting" : ""
                }`}
              >
                <input
                  type="checkbox"
                  className="checkbox"
                  checked={todo.isCompleted}
                  onChange={() => handleToggle(todo.id)}
                  disabled={togglingId === todo.id || deletingId === todo.id}
                />

                {editingId === todo.id ? (
                  <input
                    type="text"
                    className="input edit-input"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onKeyPress={(e) =>
                      e.key === "Enter" &&
                      savingId !== todo.id &&
                      handleSaveEdit(todo.id)
                    }
                    disabled={savingId === todo.id}
                    autoFocus
                  />
                ) : (
                  <span className="todo-title">{todo.title}</span>
                )}

                <div className="todo-actions">
                  {editingId === todo.id ? (
                    <>
                      <button
                        className="btn btn-save"
                        onClick={() => handleSaveEdit(todo.id)}
                        disabled={savingId === todo.id || !editValue.trim()}
                      >
                        {savingId === todo.id ? "Đang lưu..." : "Lưu"}
                      </button>
                      <button
                        className="btn btn-cancel"
                        onClick={handleCancelEdit}
                        disabled={savingId === todo.id}
                      >
                        Hủy
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="btn btn-edit"
                        onClick={() => handleStartEdit(todo)}
                        disabled={
                          deletingId === todo.id || togglingId === todo.id
                        }
                      >
                        Sửa
                      </button>
                      <button
                        className="btn btn-delete"
                        onClick={() => handleDelete(todo.id)}
                        disabled={
                          deletingId === todo.id || togglingId === todo.id
                        }
                      >
                        {deletingId === todo.id ? "Đang xóa..." : "Xóa"}
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
        {/* CORS Test Display */}
        <div className="cors-test-section">
          <h3 className="cors-title">🔗 CORS Test Result</h3>
          {corsLoading ? (
            <div className="cors-loading">
              <div className="spinner-small"></div>
              <span>Đang kiểm tra CORS...</span>
            </div>
          ) : corsError ? (
            <div className="cors-error">
              <span>❌ Lỗi: {corsError}</span>
              <button onClick={callApiF8} className="btn-retry">
                Thử lại
              </button>
            </div>
          ) : corsData ? (
            <div className="cors-success">
              <div className="cors-header">
                <span>✅ Kết nối thành công</span>
                <button onClick={callApiF8} className="btn-refresh">
                  🔄 Làm mới
                </button>
              </div>
              <pre className="cors-data">
                {JSON.stringify(corsData, null, 2)}
              </pre>
            </div>
          ) : (
            <div className="cors-empty">
              <span>Chưa có dữ liệu</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
