// MongoDB initialization script
db = db.getSiblingDB('coursemanagement');

// Create collections
db.createCollection('auths');
db.createCollection('courses');
db.createCollection('recommendations');

// Create indexes for better performance
db.auths.createIndex({ "email": 1 }, { unique: true });
db.auths.createIndex({ "role": 1 });

db.courses.createIndex({ "title": "text", "description": "text", "category": "text", "instructor": "text" });
db.courses.createIndex({ "category": 1 });
db.courses.createIndex({ "instructor": 1 });

db.recommendations.createIndex({ "user": 1 });
db.recommendations.createIndex({ "createdAt": -1 });

// Insert sample admin user
db.auths.insertOne({
  fullName: "Admin User",
  email: "admin@example.com",
  password: "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi", // password
  role: "ADMIN",
  courses: [],
  createdAt: new Date(),
  updatedAt: new Date()
});

// Insert sample courses
db.courses.insertMany([
  {
    title: "Introduction to Computer Science",
    description: "Learn the fundamentals of computer science including algorithms, data structures, and programming concepts.",
    category: "Computer Science",
    instructor: "Dr. John Smith",
    duration: "12 weeks",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "Advanced Machine Learning",
    description: "Deep dive into machine learning algorithms, neural networks, and AI applications.",
    category: "Artificial Intelligence",
    instructor: "Dr. Jane Doe",
    duration: "16 weeks",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "Web Development Bootcamp",
    description: "Complete web development course covering HTML, CSS, JavaScript, and modern frameworks.",
    category: "Web Development",
    instructor: "Prof. Mike Johnson",
    duration: "20 weeks",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "Data Science Fundamentals",
    description: "Introduction to data science, statistics, and data analysis using Python and R.",
    category: "Data Science",
    instructor: "Dr. Sarah Wilson",
    duration: "14 weeks",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "Cybersecurity Essentials",
    description: "Learn about network security, cryptography, and ethical hacking techniques.",
    category: "Cybersecurity",
    instructor: "Prof. Alex Brown",
    duration: "10 weeks",
    createdAt: new Date(),
    updatedAt: new Date()
  }
]);

print("Database initialized successfully!");
