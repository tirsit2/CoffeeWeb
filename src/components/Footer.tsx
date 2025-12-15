export default function Footer() {
  return (
    <footer className="bg-dark text-white py-4">
      <div className="container">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div className="h5 mb-0">Coffee</div>
          <div className="social-links">
            <a href="#" className="text-white mx-2">
              <i className="bi bi-facebook"></i>
            </a>
            <a href="#" className="text-white mx-2">
              <i className="bi bi-instagram"></i>
            </a>
            <a href="#" className="text-white mx-2">
              <i className="bi bi-linkedin"></i>
            </a>
          </div>
        </div>
        
        <div className="text-center pt-3 border-top">
          <a
            href="https://github.com/Tirsitt"
            className="text-white text-decoration-none d-inline-flex align-items-center justify-content-center"
            target="_blank"
            rel="noopener noreferrer"
          >
            Made by &nbsp;
            <i className="bi bi-github me-1"></i>
            Tirsit
          </a>
        </div>
      </div>
    </footer>
  );
}