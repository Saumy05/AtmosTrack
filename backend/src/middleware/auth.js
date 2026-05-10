const admin = require('firebase-admin');

// Initialize firebase admin only if service account is provided in environment variables
// Normally you'd load serviceAccountKey.json
if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    try {
        const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount)
        });
    } catch (error) {
        console.error("Firebase Admin initialization error:", error);
    }
} else {
    console.warn("FIREBASE_SERVICE_ACCOUNT not set in environment. Authentication middleware will bypass or fail.");
}

const verifyToken = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        // For development/student project, we might just bypass auth if token not provided 
        // to not break the frontend if it doesn't send token yet.
        // But strictly it should return 401. Let's return 401.
        return res.status(401).json({ error: "Unauthorized: No token provided" });
    }

    const token = authHeader.split(' ')[1];

    try {
        if (!admin.apps.length) {
            // If firebase is not initialized (e.g. missing env vars), bypass for demo purposes
            console.warn("Bypassing auth check due to missing Firebase configuration");
            req.user = { uid: "mock-user", email: "mock@example.com" };
            return next();
        }
        
        const decodedToken = await admin.auth().verifyIdToken(token);
        req.user = decodedToken;
        next();
    } catch (error) {
        console.error("Auth error:", error);
        res.status(401).json({ error: "Unauthorized: Invalid token" });
    }
};

module.exports = { verifyToken };
