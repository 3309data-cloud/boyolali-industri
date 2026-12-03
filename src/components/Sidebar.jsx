export default function Sidebar({ data, setSearch, setHoveredItem, setSelected }) {
  return (
    <div
      style={{
        width: "280px",
        height: "100vh",
        overflowY: "auto",
        padding: "16px",
        borderRight: "1px solid #eee",
        background: "#fff",
        fontFamily: "Inter, sans-serif",
      }}
    >
      {/* Search */}
      <input
        type="text"
        placeholder="Cari perusahaan..."
        onChange={(e) => setSearch(e.target.value)}
        style={{
          width: "90%",
          padding: "10px 12px",
          borderRadius: "10px",
          border: "1px solid #ddd",
          marginBottom: "16px",
          outline: "none",
          fontSize: "14px",
          transition: "0.2s",
        }}
        onFocus={(e) => (e.target.style.border = "1px solid #0077ff")}
        onBlur={(e) => (e.target.style.border = "1px solid #ddd")}
      />

      {/* List */}
      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {data.map((item, index) => (
          <li
            key={index}
            style={{
              padding: "12px",
              borderRadius: "10px",
              marginBottom: "10px",
              cursor: "pointer",
              transition: "0.2s",
            }}
            onMouseEnter={() => setHoveredItem(item)} // hover marker
            onMouseLeave={() => setHoveredItem(null)}  // reset hover
            onClick={() => setSelected(item)}          // 🔹 buka popup di desktop
            onMouseOver={(e) => (e.currentTarget.style.background = "#f5f8ff")}
            onMouseOut={(e) => (e.currentTarget.style.background = "transparent")}
          >
            <div style={{ fontWeight: 600, fontSize: "14px" }}>{item.nama}</div>
            <div
              style={{
                fontSize: "12px",
                marginTop: "4px",
                color: "#444",
                lineHeight: "1.3",
              }}
            >
              {item.alamat}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
