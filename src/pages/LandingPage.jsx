

const LandingPage = () => {
  return (
    <div className="flex flex-col items-center justify-between min-h-screen bg-gradient-to-r from-purple-600 to-blue-500 text-white">
      <header className="text-center mt-16 animate-fade-in">
        <h1 className="text-5xl font-bold mb-4">Welcome to Our Enquiry & Booking System</h1>
        <p className="text-lg">Efficiently manage your enquiries and book your services with ease.</p>
      </header>

      <div className="flex gap-8 mt-10 animate-bounce-in">
        <button
          className="px-6 py-3 text-lg font-semibold bg-yellow-500 hover:bg-yellow-400 transition-transform transform hover:scale-105 rounded-lg shadow-lg"
          onClick={() => window.location.href = '/track-enquiry'}
        >
          Track Enquiry
        </button>
        <button
          className="px-6 py-3 text-lg font-semibold bg-green-500 hover:bg-green-400 transition-transform transform hover:scale-105 rounded-lg shadow-lg"
          onClick={() => window.location.href = '/book-now'}
        >
          Book Now
        </button>
      </div>

      <footer className="text-center mt-16 mb-8 animate-fade-in">
        <p className="text-sm">&copy; 2024 Your Company. All Rights Reserved.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
