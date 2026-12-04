export const corsConfig = {
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) {
      return callback(null, true)
    }

    // Allow your frontend origin in development
    const allowedOrigins = [
      "http://localhost:5173",
      "http://localhost:4173",
      "http://localhost:3000",
      "http://127.0.0.1:5173",
      "http://127.0.0.1:4173",
    ]

    if (allowedOrigins.includes(origin)) {
      callback(null, true)
    } else {
      callback(null, true) // Allow all origins for now, customize for production
    }
  },
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Requested-With",
    "Accept",
  ],
  credentials: true,
  maxAge: 86400, // 24 hours
}
