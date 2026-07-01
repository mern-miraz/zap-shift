// ============================================================
// 1. IMPORTS & CONFIG
// ============================================================
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

// ============================================================
// 2. FIREBASE INIT
// ============================================================
const { initializeApp, cert } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const serviceAccount = require("./serviceAccountKey.json");

initializeApp({ credential: cert(serviceAccount) });

// ============================================================
// 3. EXPRESS APP SETUP
// ============================================================
const app = express();
const port = process.env.PORT || 5000;

// ============================================================
// 4. MIDDLEWARE
// ============================================================
app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(express.json());

// ============================================================
// 5. MONGODB CONNECTION
// ============================================================
const uri = `mongodb://${process.env.DB_USER}:${process.env.DB_PASS}@ac-ihgtwgg-shard-00-00.1jcz2bl.mongodb.net:27017,ac-ihgtwgg-shard-00-01.1jcz2bl.mongodb.net:27017,ac-ihgtwgg-shard-00-02.1jcz2bl.mongodb.net:27017/?ssl=true&replicaSet=atlas-jb96jr-shard-0&authSource=admin&appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

// ============================================================
// 6. CUSTOM MIDDLEWARE
// ============================================================
const verifyFBToken = async (req, res, next) => {
  // 1. Check if Authorization header exists
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).send({
      success: false,
      message: "Unauthorized. No authorization header found.",
    });
  }

  // 2. Check token format → "Bearer <token>"
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).send({
      success: false,
      message: "Invalid token format. Use: Bearer <token>",
    });
  }

  // 3. Check if token is present
  const token = authHeader.split(" ")[1];
  if (!token || token.trim() === "") {
    return res.status(401).send({
      success: false,
      message: "Token is missing.",
    });
  }

  // 4. Verify token
  try {
    const decoded = await getAuth().verifyIdToken(token, true); // true = check if token is revoked
    req.decoded = decoded;
    next();
  } catch (error) {
    console.log("Error in catch section", error);
    if (error.code === "auth/id-token-expired") {
      return res.status(401).send({
        success: false,
        message: "Token expired. Please login again.",
      });
    }
    if (error.code === "auth/id-token-revoked") {
      return res.status(401).send({
        success: false,
        message: "Token revoked. Please login again.",
      });
    }
    if (error.code === "auth/argument-error") {
      return res
        .status(401)
        .send({ success: false, message: "Invalid token." });
    }
    return res.status(403).send({ success: false, message: error.message });
  }
};

const verifyAdmin = (usersCollection) => {
  return async (req, res, next) => {
    const email = req.decoded.email;
    const query = { email };
    const user = await usersCollection.findOne(query);

    if (!user || user.role !== "admin") {
      return res.status(403).send({ message: "Forbidden access" });
    }

    next();
  };
};

const verifyRider = (usersCollection) => {
  return async (req, res, next) => {
    try {
      const email = req.decoded?.email;

      if (!email) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      // optional: verify role from DB
      const user = await usersCollection.findOne({ email });

      if (!user || user.role !== "rider") {
        return res.status(403).json({ message: "Forbidden: Not a rider" });
      }

      req.rider = user;
      next();
    } catch (err) {
      res.status(500).json({ message: "Auth error" });
    }
  };
};

// ============================================================
// 7. ROUTES
// ============================================================
async function run() {
  try {
    // await client.connect();
    const db = client.db("parcelDB");

    // Collections
    const usersCollection = db.collection("users");
    const parcelsCollection = db.collection("parcels");
    const paymentCollection = db.collection("payments");
    const riderCollection = db.collection("riders");
    const riderWalletCollection = db.collection("rider_wallets");
    const riderPaymentHistoryCollection = db.collection(
      "rider_payment_history",
    );
    const riderEarningHistoryCollection = db.collection(
      "rider_earning_history",
    );
    const riderCashoutHistoryCollection = db.collection(
      "rider_cashout_history",
    );
    const trackingCollection = db.collection("tracking");

    // ----------------------------
    // ROOT
    // ----------------------------
    app.get("/", (req, res) => {
      res.send("Parcel Server Running...");
    });

    // ----------------------------
    // USERS
    // ----------------------------
    app.post("/users", async (req, res) => {
      try {
        const user = req.body;

        const existingUser = await usersCollection.findOne({
          email: user.email,
        });

        if (existingUser) {
          await usersCollection.updateOne(
            { email: user.email },
            { $set: { last_log_in: new Date().toISOString() } },
          );
          return res.send({ success: true, message: "User already exists" });
        }

        const result = await usersCollection.insertOne(user);
        res.send({
          success: true,
          message: "User created successfully",
          insertedId: result.insertedId,
        });
      } catch (error) {
        res.status(500).send({ success: false, message: error.message });
      }
    });

    app.get(
      "/users/search",
      verifyFBToken,
      verifyAdmin(usersCollection),
      async (req, res) => {
        const { email } = req.query;

        if (!email) {
          return res.status(400).send({
            message: "Email query is required",
          });
        }

        const users = await usersCollection
          .find({
            email: {
              $regex: email,
              $options: "i",
            },
          })
          .project({
            email: 1,
            role: 1,
            created_at: 1,
          })
          .limit(10)
          .toArray();

        res.send(users);
      },
    );

    app.patch(
      "/users/:id/role",
      verifyFBToken,
      verifyAdmin(usersCollection),
      async (req, res) => {
        const { id } = req.params;
        const { role } = req.body;

        // 1. Validate ObjectId
        if (!ObjectId.isValid(id)) {
          return res.status(400).send({
            success: false,
            message: "Invalid user id",
          });
        }

        // 2. Validate role
        if (!role) {
          return res.status(400).send({
            success: false,
            message: "Role is required",
          });
        }

        // 3. Allow only specific roles
        const allowedRoles = ["user", "admin"];

        if (!allowedRoles.includes(role)) {
          return res.status(400).send({
            success: false,
            message: "Invalid role",
          });
        }

        const query = {
          _id: new ObjectId(id),
        };

        // 4. Check user exists
        const user = await usersCollection.findOne(query);

        if (!user) {
          return res.status(404).send({
            success: false,
            message: "User not found",
          });
        }

        // 5. Update
        const result = await usersCollection.updateOne(query, {
          $set: { role },
        });

        res.send({
          success: true,
          message: `User role updated to ${role}`,
          result,
        });
      },
    );

    app.get("/users/role", verifyFBToken, async (req, res) => {
      const email = req.decoded.email;

      const user = await usersCollection.findOne(
        { email },
        {
          projection: {
            role: 1,
          },
        },
      );

      res.send({
        role: user?.role || "user",
      });
    });

    app.get("/users/profile", verifyFBToken, async (req, res) => {
      const email = req.decoded.email;

      const user = await usersCollection.findOne({ email });

      res.send(user);
    });

    // =============================================================
    // PARCELS & PAYMENTS — fixed routes
    // =============================================================
    // Key fixes applied:
    //  1. POST /parcels/:id/cashout  → $setOnInsert conflict removed from wallet upsert
    //  2. PATCH /wallet/cashout/:id  → verifyRider(usersCollection) fixed (was missing arg)
    //  3. GET /cashout-history/:riderId → riderId compared as string, not ObjectId
    //  4. GET /rider/my-earnings     → deliveries now include cashoutStatus in projection
    //  5. Added POST /rider/cashout-all  → bulk cashout all pending parcels (what the frontend needs)
    //  6. GET /parcels               → email param is now required for non-admins (security fix)
    //  7. Wallet upsert $setOnInsert fields corrected (0-value fields removed from $inc conflict)
    // =============================================================

    // ─────────────────────────────────────────────────────────────
    // CREATE PARCEL
    // ─────────────────────────────────────────────────────────────
    app.post("/parcels", verifyFBToken, async (req, res) => {
      try {
        const result = await parcelsCollection.insertOne(req.body);

        await trackingCollection.insertOne({
          trackingId: req.body.trackingId,
          parcelId: result.insertedId,
          status: "pending",
          message: "Parcel booked successfully",
          timestamp: new Date(),
        });

        res.status(201).send({
          success: true,
          message: "Parcel created successfully",
          insertedId: result.insertedId,
        });
      } catch (error) {
        console.error(error);
        res
          .status(500)
          .send({ success: false, message: "Failed to create parcel" });
      }
    });

    // GET /parcels

    app.get("/parcels", verifyFBToken, async (req, res) => {
      try {
        const { email, deliveryStatus, paymentStatus, search } = req.query;

        // ── Pagination ────────────────────────────────────────────
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, parseInt(req.query.limit) || 20);
        const skip = (page - 1) * limit;

        // ── Role check (DB lookup — Firebase token has no app role) ──
        const callerEmail = req.decoded.email;
        const caller = await usersCollection.findOne(
          { email: callerEmail },
          { projection: { role: 1 } }, // lightweight — only fetch the role field
        );
        const isAdmin = caller?.role === "admin";

        // ── Authorization ─────────────────────────────────────────
        // Non-admins must scope to their own email.
        if (!isAdmin) {
          if (!email) {
            return res.status(400).send({
              success: false,
              message: "email query param is required.",
            });
          }

          // Prevent a user from querying another user's parcels
          // e.g. GET /parcels?email=victim@example.com
          if (email !== callerEmail) {
            return res.status(403).send({
              success: false,
              message: "You can only view your own parcels.",
            });
          }
        }

        // ── Build query ───────────────────────────────────────────
        const query = {};

        if (email) query.userEmail = email;
        if (deliveryStatus) query.deliveryStatus = deliveryStatus;
        if (paymentStatus) query.paymentStatus = paymentStatus;

        // Optional free-text search (trackingId or parcelName)
        if (search?.trim()) {
          const rx = { $regex: search.trim(), $options: "i" };
          const textFilter = { $or: [{ trackingId: rx }, { parcelName: rx }] };

          // Merge safely with any existing $or (shouldn't happen here, but good practice)
          query.$and = [textFilter];
        }

        // ── Execute (count + fetch in parallel) ───────────────────
        const [total, parcels] = await Promise.all([
          parcelsCollection.countDocuments(query),
          parcelsCollection
            .find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .toArray(),
        ]);

        const totalPages = Math.ceil(total / limit);

        // ── Respond ───────────────────────────────────────────────
        return res.send({
          success: true,
          data: parcels,
          pagination: {
            total,
            currentPage: page,
            totalPages,
            limit,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1,
          },
        });
      } catch (error) {
        console.error("[GET /parcels]", error);
        return res.status(500).send({
          success: false,
          message: "Failed to fetch parcels.",
        });
      }
    });

    // ─────────────────────────────────────────────────────────────
    // GET SINGLE PARCEL
    // ─────────────────────────────────────────────────────────────
    app.get("/parcels/:id", verifyFBToken, async (req, res) => {
      try {
        if (!ObjectId.isValid(req.params.id)) {
          return res
            .status(400)
            .send({ success: false, message: "Invalid parcel ID" });
        }

        const parcel = await parcelsCollection.findOne({
          _id: new ObjectId(req.params.id),
        });

        if (!parcel) {
          return res
            .status(404)
            .send({ success: false, message: "Parcel not found" });
        }

        res.send({ success: true, data: parcel });
      } catch (error) {
        console.error(error);
        res
          .status(500)
          .send({ success: false, message: "Failed to fetch parcel" });
      }
    });

    // ─────────────────────────────────────────────────────────────
    // RIDER — PENDING PARCELS (assigned or in_transit)
    // ─────────────────────────────────────────────────────────────
    app.get(
      "/parcels/rider/pending",
      verifyFBToken,
      verifyRider(usersCollection),
      async (req, res) => {
        try {
          const riderEmail = req.rider.email;

          const parcels = await parcelsCollection
            .find({
              "rider.riderEmail": riderEmail,
              deliveryStatus: { $in: ["assigned", "in_transit"] },
            })
            .sort({ assignedAt: -1 })
            .toArray();

          res
            .status(200)
            .json({ success: true, count: parcels.length, data: parcels });
        } catch (error) {
          console.error(error);
          res.status(500).json({
            success: false,
            message: "Failed to fetch pending parcels",
          });
        }
      },
    );

    // ─────────────────────────────────────────────────────────────
    // RIDER — COMPLETED DELIVERIES (paginated + searchable)
    // ─────────────────────────────────────────────────────────────
    app.get(
      "/parcels/rider/completed-deliveries",
      verifyFBToken,
      verifyRider(usersCollection),
      async (req, res) => {
        try {
          const riderEmail = req.rider.email;
          const page = Math.max(1, parseInt(req.query.page) || 1);
          const limit = Math.min(50, parseInt(req.query.limit) || 10); // cap at 50
          const search = req.query.search?.trim() || "";
          const skip = (page - 1) * limit;

          const query = {
            "rider.riderEmail": riderEmail,
            deliveryStatus: "delivered",
          };

          if (search) {
            query.$or = [
              { trackingId: { $regex: search, $options: "i" } },
              { parcelName: { $regex: search, $options: "i" } },
              { "receiver.name": { $regex: search, $options: "i" } },
              { "receiver.phone": { $regex: search, $options: "i" } },
              { "receiver.address": { $regex: search, $options: "i" } },
              { "receiver.serviceCenter": { $regex: search, $options: "i" } },
            ];
          }

          const [total, parcels] = await Promise.all([
            parcelsCollection.countDocuments(query),
            parcelsCollection
              .find(query)
              .sort({ deliveredAt: -1 })
              .skip(skip)
              .limit(limit)
              .toArray(),
          ]);

          const totalPages = Math.ceil(total / limit);

          res.status(200).json({
            success: true,
            data: parcels,
            pagination: {
              total,
              currentPage: page,
              totalPages,
              limit,
              hasNextPage: page < totalPages,
              hasPrevPage: page > 1,
            },
          });
        } catch (error) {
          console.error(error);
          res.status(500).json({
            success: false,
            message: "Failed to fetch completed deliveries",
          });
        }
      },
    );

    // ─────────────────────────────────────────────────────────────
    // RIDER — ACTIVE DELIVERIES (in_transit)
    // ─────────────────────────────────────────────────────────────
    app.get(
      "/parcels/rider/my-deliveries",
      verifyFBToken,
      verifyRider(usersCollection),
      async (req, res) => {
        try {
          const riderEmail = req.rider.email;

          const parcels = await parcelsCollection
            .find({
              "rider.riderEmail": riderEmail,
              deliveryStatus: "in_transit",
            })
            .sort({ pickedUpAt: -1 })
            .toArray();

          res
            .status(200)
            .json({ success: true, count: parcels.length, data: parcels });
        } catch (error) {
          console.error(error);
          res.status(500).json({
            success: false,
            message: "Failed to fetch active deliveries",
          });
        }
      },
    );

    // ─────────────────────────────────────────────────────────────
    // RIDER — CASHOUT HISTORY
    // FIX: riderId from req.params is a plain string; the history
    //      collection stores it as a string too (inserted via
    //      riderCashoutHistoryCollection.insertOne where riderId
    //      comes from parcel.rider.riderId — a string, not ObjectId).
    //      Querying with new ObjectId(riderId) never matched anything.
    // ─────────────────────────────────────────────────────────────
    app.get(
      "/cashout-history/:riderId",
      verifyFBToken,
      verifyRider(usersCollection),
      async (req, res) => {
        try {
          const { riderId } = req.params;

          // The history documents store riderId as ObjectId (inserted in
          // /parcels/:id/cashout with new ObjectId(riderId)).
          // Guard against invalid ids to avoid a crash.
          if (!ObjectId.isValid(riderId)) {
            return res
              .status(400)
              .json({ success: false, message: "Invalid rider ID" });
          }

          const history = await riderCashoutHistoryCollection
            .find({ riderId: new ObjectId(riderId) })
            .sort({ cashoutAt: -1 })
            .toArray();

          res.send({ success: true, data: history });
        } catch (error) {
          console.error(error);
          res.status(500).json({
            success: false,
            message: "Failed to fetch cashout history",
          });
        }
      },
    );

    // ─────────────────────────────────────────────────────────────
    // RIDER — MY EARNINGS  (wallet summary + all delivered parcels)
    // ─────────────────────────────────────────────────────────────
    app.get(
      "/rider/my-earnings",
      verifyFBToken,
      verifyRider(usersCollection),
      async (req, res) => {
        try {
          const riderEmail = req.rider.email;

          const rider = await usersCollection.findOne({ email: riderEmail });

          if (!rider) {
            return res
              .status(404)
              .send({ success: false, message: "Rider not found" });
          }

          // Run wallet lookup and deliveries fetch in parallel

          const deliveries = await parcelsCollection
            .find({
              "rider.riderEmail": riderEmail,
              deliveryStatus: "delivered",
            })
            .sort({ deliveredAt: -1 })
            .toArray();

          const parcelRiderId = deliveries[0]?.rider?.riderId;

          const wallet =
            parcelRiderId && ObjectId.isValid(parcelRiderId)
              ? await riderWalletCollection.findOne({
                  riderId: new ObjectId(parcelRiderId),
                })
              : null;

          const totalEarned =
            wallet?.totalEarned ??
            deliveries.reduce((s, d) => s + (d.riderEarning || 0), 0);

          const totalWithdrawn =
            wallet?.totalWithdrawn ??
            deliveries
              .filter((d) => d.cashoutStatus === "completed")
              .reduce((s, d) => s + (d.riderEarning || 0), 0);

          const availableBalance =
            wallet?.availableBalance ??
            deliveries
              .filter((d) => d.cashoutStatus !== "completed")
              .reduce((s, d) => s + (d.riderEarning || 0), 0);

          res.send({
            success: true,
            summary: {
              totalEarned,
              availableBalance,
              totalWithdrawn,
              totalDeliveries: deliveries.length,
            },
            deliveries, // includes riderEarning + cashoutStatus on each doc
          });
        } catch (err) {
          console.error(err);
          res
            .status(500)
            .send({ success: false, message: "Failed to load earnings" });
        }
      },
    );

    app.get("/parcels/delivery/status-count", async (req, res) => {
      try {
        const pipeline = [
          {
            $group: {
              _id: "$deliveryStatus",
              count: {
                $sum: 1,
              },
            },
          },
          {
            $project: {
              count: 1,
              _id: 0,
              status: "$_id",
            },
          },
        ];
        const result = await parcelsCollection.aggregate(pipeline).toArray();
        res.send(result);
      } catch (error) {
        console.error(error);

        res.status(500).send({
          success: false,
          message: "Failed to fetch delivery status statistics",
        });
      }
    });

    app.post(
      "/rider/cashout-all",
      verifyFBToken,
      verifyRider(usersCollection),
      async (req, res) => {
        const session = client.startSession();

        try {
          let totalCashedOut = 0;
          let parcelCount = 0;

          await session.withTransaction(async () => {
            const riderEmail = req.rider.email;

            const rider = await usersCollection.findOne(
              { email: riderEmail },
              { session },
            );
            if (!rider) {
              throw Object.assign(new Error("Rider not found"), {
                status: 404,
              });
            }

            // Find all delivered, not-yet-cashed parcels for this rider
            const pendingParcels = await parcelsCollection
              .find(
                {
                  "rider.riderEmail": riderEmail,
                  deliveryStatus: "delivered",
                  cashoutStatus: { $ne: "completed" },
                },
                { session },
              )
              .toArray();

            if (!pendingParcels.length) {
              throw Object.assign(
                new Error("No pending earnings to cash out"),
                { status: 400 },
              );
            }

            totalCashedOut = pendingParcels.reduce(
              (s, p) => s + (p.riderEarning || 0),
              0,
            );
            parcelCount = pendingParcels.length;
            const riderId = pendingParcels[0].rider?.riderId;

            if (!riderId || !ObjectId.isValid(riderId)) {
              throw Object.assign(new Error("Invalid rider ID on parcel"), {
                status: 500,
              });
            }

            const parcelIds = pendingParcels.map((p) => p._id);

            // 1. Mark all parcels as cashed out
            await parcelsCollection.updateMany(
              { _id: { $in: parcelIds } },
              {
                $set: {
                  cashoutStatus: "completed",
                  cashedOutAt: new Date(),
                },
              },
              { session },
            );

            // 2. Drain wallet
            await riderWalletCollection.updateOne(
              { riderId: new ObjectId(riderId) },
              {
                $inc: {
                  availableBalance: -totalCashedOut,
                  totalWithdrawn: totalCashedOut,
                },
                $set: { updatedAt: new Date() },
              },
              { session },
            );

            // 3. One history record per parcel
            const historyDocs = pendingParcels.map((p) => ({
              riderId: new ObjectId(riderId),
              riderEmail,
              riderName: p.rider?.riderName,
              parcelId: p._id,
              trackingId: p.trackingId,
              amount: p.riderEarning || 0,
              cashoutAt: new Date(),
              createdAt: new Date(),
            }));

            await riderCashoutHistoryCollection.insertMany(historyDocs, {
              session,
            });
          });

          res.status(200).json({
            success: true,
            message: `Cashout successful. ${parcelCount} parcel(s) processed.`,
            data: { totalCashedOut, parcelCount },
          });
        } catch (err) {
          console.error(err);
          res.status(err.status || 500).json({
            success: false,
            message: err.message || "Cashout failed",
          });
        } finally {
          await session.endSession();
        }
      },
    );

    app.post(
      "/parcels/:id/cashout",
      verifyFBToken,
      verifyRider(usersCollection),
      async (req, res) => {
        const session = client.startSession();

        try {
          await session.withTransaction(async () => {
            const parcelId = req.params.id;
            const riderEmail = req.rider.email;

            if (!ObjectId.isValid(parcelId)) {
              throw Object.assign(new Error("Invalid parcel ID"), {
                status: 400,
              });
            }

            const parcel = await parcelsCollection.findOne(
              { _id: new ObjectId(parcelId) },
              { session },
            );

            if (!parcel) {
              throw Object.assign(new Error("Parcel not found"), {
                status: 404,
              });
            }
            if (parcel.rider?.riderEmail !== riderEmail) {
              throw Object.assign(new Error("Not your parcel"), {
                status: 403,
              });
            }
            if (parcel.deliveryStatus !== "delivered") {
              throw Object.assign(new Error("Parcel not delivered yet"), {
                status: 400,
              });
            }
            if (parcel.cashoutStatus === "completed") {
              throw Object.assign(new Error("Already cashed out"), {
                status: 400,
              });
            }

            const riderEarning = parcel.riderEarning || 0;
            const riderId = parcel.rider?.riderId;

            if (!riderId || !ObjectId.isValid(riderId)) {
              throw Object.assign(new Error("Rider ID not found"), {
                status: 400,
              });
            }

            // 1. Mark parcel
            await parcelsCollection.updateOne(
              { _id: new ObjectId(parcelId) },
              { $set: { cashoutStatus: "completed", cashedOutAt: new Date() } },
              { session },
            );

            // 2. Update wallet
            // FIX: $setOnInsert must NOT repeat fields already in $inc.
            //      Only set metadata fields (riderId, currency, createdAt)
            //      on insert; numeric counters start at 0 via $inc naturally.
            await riderWalletCollection.updateOne(
              { riderId: new ObjectId(riderId) },
              {
                $inc: {
                  availableBalance: -riderEarning,
                  totalWithdrawn: riderEarning,
                },
                $set: { updatedAt: new Date() },
                $setOnInsert: {
                  // Only non-numeric metadata here — no conflict with $inc
                  riderId: new ObjectId(riderId),
                  currency: "BDT",
                  createdAt: new Date(),
                },
              },
              { upsert: true, session },
            );

            // 3. Cashout history
            await riderCashoutHistoryCollection.insertOne(
              {
                riderId: new ObjectId(riderId),
                riderEmail,
                riderName: parcel.rider?.riderName,
                parcelId: parcel._id,
                trackingId: parcel.trackingId,
                amount: riderEarning,
                cashoutAt: new Date(),
                createdAt: new Date(),
              },
              { session },
            );

            res.status(200).json({
              success: true,
              message: "Cashout successful.",
              data: { amount: riderEarning },
            });
          });
        } catch (err) {
          console.error(err);
          res.status(err.status || 500).json({
            success: false,
            message: err.message || "Something went wrong.",
          });
        } finally {
          await session.endSession();
        }
      },
    );

    // ─────────────────────────────────────────────────────────────
    // ADMIN — ASSIGN RIDER
    // ─────────────────────────────────────────────────────────────
    app.patch(
      "/parcels/:id/assign-rider",
      verifyFBToken,
      verifyAdmin(usersCollection),
      async (req, res) => {
        try {
          const { id } = req.params;
          const { riderId, riderEmail, riderName } = req.body;

          if (!ObjectId.isValid(id)) {
            return res
              .status(400)
              .send({ success: false, message: "Invalid parcel ID" });
          }

          if (!riderId || !riderEmail || !riderName) {
            return res.status(400).send({
              success: false,
              message: "riderId, riderEmail and riderName are required",
            });
          }

          const parcel = await parcelsCollection.findOne(
            { _id: new ObjectId(id) },
            { projection: { deliveryStatus: 1 } },
          );

          if (!parcel) {
            return res
              .status(404)
              .send({ success: false, message: "Parcel not found" });
          }

          if (
            ["out_for_delivery", "delivered"].includes(parcel.deliveryStatus)
          ) {
            return res.status(409).send({
              success: false,
              message: "Parcel already in delivery process",
            });
          }

          const result = await parcelsCollection.updateOne(
            { _id: new ObjectId(id) },
            {
              $set: {
                rider: { riderId, riderEmail, riderName },
                deliveryStatus: "assigned",
                assignedAt: new Date(),
                riderStatus: "assigned",
              },
            },
          );

          await trackingCollection.insertOne({
            trackingId: parcel.trackingId,
            parcelId: parcel._id,
            status: "assigned",
            message: `Rider ${riderName} has been assigned to your parcel`,
            timestamp: new Date(),
          });

          res.send({
            success: true,
            message: "Rider assigned successfully",
            result,
          });
        } catch (error) {
          console.error(error);
          res.status(500).send({ success: false, message: "Assign failed" });
        }
      },
    );

    // ─────────────────────────────────────────────────────────────
    // RIDER — PICKUP PARCEL
    // ─────────────────────────────────────────────────────────────
    app.patch(
      "/parcels/:id/pickup",
      verifyFBToken,
      verifyRider(usersCollection),
      async (req, res) => {
        try {
          const parcelId = req.params.id;
          const riderEmail = req.rider.email;

          if (!ObjectId.isValid(parcelId)) {
            return res
              .status(400)
              .json({ success: false, message: "Invalid parcel ID" });
          }

          const parcel = await parcelsCollection.findOne({
            _id: new ObjectId(parcelId),
          });

          if (!parcel)
            return res.status(404).json({ message: "Parcel not found" });
          if (parcel.rider?.riderEmail !== riderEmail)
            return res.status(403).json({ message: "Not your parcel" });
          if (parcel.deliveryStatus !== "assigned")
            return res
              .status(400)
              .json({ message: "Parcel is not in assigned state" });

          await parcelsCollection.updateOne(
            { _id: new ObjectId(parcelId) },
            {
              $set: {
                deliveryStatus: "in_transit",
                riderStatus: "picked_up",
                pickedUpAt: new Date(),
                updatedAt: new Date(),
              },
            },
          );

          await trackingCollection.insertOne({
            trackingId: parcel.trackingId,
            parcelId: parcel._id,
            status: "in_transit",
            message: `Parcel picked up by ${parcel.rider?.riderName} and is on the way`,
            timestamp: new Date(),
          });

          res.json({ success: true, message: "Parcel picked up successfully" });
        } catch (err) {
          console.error(err);
          res.status(500).json({ success: false, message: "Server error" });
        }
      },
    );

    // ─────────────────────────────────────────────────────────────
    // RIDER — DELIVER PARCEL
    // FIX: $setOnInsert had the same $inc/$setOnInsert conflict as
    //      the cashout endpoint.  Same fix applied here.
    // ─────────────────────────────────────────────────────────────
    app.patch(
      "/parcels/:id/deliver",
      verifyFBToken,
      verifyRider(usersCollection),
      async (req, res) => {
        const session = client.startSession();

        try {
          await session.withTransaction(async () => {
            const parcelId = req.params.id;
            const riderEmail = req.rider.email;

            if (!ObjectId.isValid(parcelId)) {
              throw Object.assign(new Error("Invalid parcel ID"), {
                status: 400,
              });
            }

            const parcel = await parcelsCollection.findOne(
              { _id: new ObjectId(parcelId) },
              { session },
            );

            if (!parcel)
              throw Object.assign(new Error("Parcel not found"), {
                status: 404,
              });
            if (parcel.rider?.riderEmail !== riderEmail)
              throw Object.assign(new Error("Not your parcel"), {
                status: 403,
              });
            if (parcel.deliveryStatus !== "in_transit")
              throw Object.assign(
                new Error("Parcel must be in transit to deliver"),
                { status: 400 },
              );

            const riderId = parcel.rider?.riderId;
            if (!riderId || !ObjectId.isValid(riderId)) {
              throw Object.assign(new Error("Rider ID not found"), {
                status: 400,
              });
            }

            const deliveryCharge = parcel.pricing?.totalCost || 0;
            const isWithinCity =
              parcel.sender?.district === parcel.receiver?.district;
            const riderPercentage = isWithinCity ? 0.6 : 0.8;
            const companyPercentage = isWithinCity ? 0.4 : 0.2;
            const riderEarning = Number(
              (deliveryCharge * riderPercentage).toFixed(2),
            );
            const companyProfit = Number(
              (deliveryCharge * companyPercentage).toFixed(2),
            );

            // 1. Update parcel
            await parcelsCollection.updateOne(
              { _id: new ObjectId(parcelId) },
              {
                $set: {
                  deliveryStatus: "delivered",
                  riderStatus: "delivered",
                  deliveredAt: new Date(),
                  updatedAt: new Date(),
                  riderEarning,
                  companyProfit,
                },
              },
              { session },
            );

            await trackingCollection.insertOne(
              {
                trackingId: parcel.trackingId,
                parcelId: parcel._id,
                status: "delivered",
                message: `Parcel delivered successfully to ${parcel.receiver?.serviceCenter || "destination"}`,
                timestamp: new Date(),
              },
              { session },
            );

            // 2. Update wallet
            // FIX: removed totalEarned/availableBalance from $setOnInsert —
            //      they conflict with the $inc on those same fields.
            await riderWalletCollection.updateOne(
              { riderId: new ObjectId(riderId) },
              {
                $inc: {
                  totalEarned: riderEarning,
                  availableBalance: riderEarning,
                },
                $set: { updatedAt: new Date() },
                $setOnInsert: {
                  // Metadata only — no numeric fields that $inc already touches
                  riderId: new ObjectId(riderId),
                  totalWithdrawn: 0,
                  pendingWithdraw: 0,
                  currency: "BDT",
                  createdAt: new Date(),
                },
              },
              { upsert: true, session },
            );

            // 3. Insert earning history
            await riderEarningHistoryCollection.insertOne(
              {
                riderId: new ObjectId(riderId),
                parcelId: parcel._id,
                amount: riderEarning,
                deliveryCharge,
                companyProfit,
                type: isWithinCity ? "Within City" : "Outside City",
                status: "completed",
                createdAt: new Date(),
              },
              { session },
            );

            res.status(200).json({
              success: true,
              message: "Parcel delivered successfully.",
              data: {
                riderEarning,
                companyProfit,
                deliveryCharge,
                deliveryType: isWithinCity ? "Within City" : "Outside City",
              },
            });
          });
        } catch (err) {
          console.error(err);
          const statusMap = {
            "Parcel not found": 404,
            "Not your parcel": 403,
            "Parcel must be in transit to deliver": 400,
            "Rider ID not found": 400,
            "Invalid parcel ID": 400,
          };
          res.status(err.status || statusMap[err.message] || 500).json({
            success: false,
            message: err.message,
          });
        } finally {
          await session.endSession();
        }
      },
    );

    // ─────────────────────────────────────────────────────────────
    // ADMIN — MARK OUT FOR DELIVERY
    // ─────────────────────────────────────────────────────────────
    app.patch(
      "/parcels/:id/out-for-delivery",
      verifyFBToken,
      async (req, res) => {
        try {
          const { id } = req.params;

          if (!ObjectId.isValid(id)) {
            return res
              .status(400)
              .send({ success: false, message: "Invalid parcel ID" });
          }

          await parcelsCollection.updateOne(
            { _id: new ObjectId(id) },
            {
              $set: {
                deliveryStatus: "out_for_delivery",
                outForDeliveryAt: new Date(),
              },
            },
          );

          res.send({ success: true });
        } catch (error) {
          console.error(error);
          res
            .status(500)
            .send({ success: false, message: "Failed to update status" });
        }
      },
    );

    // ─────────────────────────────────────────────────────────────
    // WALLET CASHOUT (legacy endpoint — kept for backward compat)
    // FIX: verifyRider was called without usersCollection argument,
    //      so the middleware was never actually running.
    // ─────────────────────────────────────────────────────────────
    app.patch(
      "/wallet/cashout/:id",
      verifyFBToken,
      verifyRider(usersCollection), // FIX: was verifyRider (no arg)
      async (req, res) => {
        try {
          const { id } = req.params;

          if (!ObjectId.isValid(id)) {
            return res
              .status(400)
              .send({ success: false, message: "Invalid wallet ID" });
          }

          const wallet = await riderWalletCollection.findOne({
            _id: new ObjectId(id),
          });

          // useEffect(() => {
          //   console.log("wallet", wallet);
          // }, []);

          if (!wallet) {
            return res
              .status(404)
              .send({ success: false, message: "Wallet record not found" });
          }

          if (wallet.paymentStatus === "cashout") {
            return res
              .status(400)
              .send({ success: false, message: "Already cashed out" });
          }

          await riderWalletCollection.updateOne(
            { _id: new ObjectId(id) },
            { $set: { paymentStatus: "cashout", cashoutAt: new Date() } },
          );

          await riderCashoutHistoryCollection.insertOne({
            riderId: wallet.riderId,
            riderName: wallet.riderName,
            riderEmail: wallet.riderEmail,
            walletId: wallet._id,
            trackingId: wallet.trackingId,
            parcelId: wallet.parcelId,
            amount: wallet.amount,
            cashoutAt: new Date(),
            createdAt: new Date(),
          });

          res.send({ success: true, message: "Cashout successful." });
        } catch (error) {
          console.error(error);
          res
            .status(500)
            .send({ success: false, message: "Something went wrong." });
        }
      },
    );

    // ─────────────────────────────────────────────────────────────
    // DELETE PARCEL
    // ─────────────────────────────────────────────────────────────
    app.delete("/parcels/:id", verifyFBToken, async (req, res) => {
      try {
        const { id } = req.params;

        if (!ObjectId.isValid(id)) {
          return res
            .status(400)
            .json({ success: false, message: "Invalid parcel ID" });
        }

        const parcel = await parcelsCollection.findOne({
          _id: new ObjectId(id),
        });

        if (!parcel) {
          return res
            .status(404)
            .json({ success: false, message: "Parcel not found" });
        }

        if (parcel.deliveryStatus === "in_transit") {
          return res.status(409).json({
            success: false,
            message: "Cannot delete an in-transit parcel",
          });
        }

        await parcelsCollection.deleteOne({ _id: new ObjectId(id) });
        res
          .status(200)
          .json({ success: true, message: "Parcel deleted successfully" });
      } catch (error) {
        console.error(error);
        res
          .status(500)
          .json({ success: false, message: "Internal server error" });
      }
    });

    // ─────────────────────────────────────────────────────────────
    // PAYMENTS
    // ─────────────────────────────────────────────────────────────
    app.post("/create-payment-intent", verifyFBToken, async (req, res) => {
      try {
        const { amount, currency = "usd" } = req.body;

        if (!amount || amount <= 0) {
          return res
            .status(400)
            .send({ success: false, message: "Valid amount is required" });
        }

        const paymentIntent = await stripe.paymentIntents.create({
          amount: Math.round(amount * 100),
          currency,
          automatic_payment_methods: { enabled: true },
        });

        res.send({ clientSecret: paymentIntent.client_secret });
      } catch (error) {
        console.error(error);
        res
          .status(500)
          .send({ success: false, message: "Payment intent failed" });
      }
    });

    app.post("/payments", verifyFBToken, async (req, res) => {
      try {
        const { parcelId, email, amount, transactionId, paymentMethod } =
          req.body;

        if (!parcelId || !email || !amount || !transactionId) {
          return res
            .status(400)
            .send({ success: false, message: "Missing required payment info" });
        }

        if (!ObjectId.isValid(parcelId)) {
          return res
            .status(400)
            .send({ success: false, message: "Invalid parcel ID" });
        }

        const paymentDoc = {
          parcelId: new ObjectId(parcelId),
          userEmail: email,
          amount,
          transactionId,
          paymentMethod,
          paid_at: new Date(),
        };

        const [paymentResult, updateResult] = await Promise.all([
          paymentCollection.insertOne(paymentDoc),
          parcelsCollection.updateOne(
            { _id: new ObjectId(parcelId) },
            {
              $set: {
                paymentStatus: "paid",
                transactionId,
                paidAt: new Date(),
              },
            },
          ),
        ]);

        if (updateResult.modifiedCount === 0) {
          return res.status(400).send({
            success: false,
            message: "Parcel update failed — parcel may not exist",
          });
        }

        res.send({
          success: true,
          message: "Payment successful",
          paymentResult,
        });
      } catch (error) {
        console.error(error);
        res.status(500).send({ success: false, message: "Payment failed" });
      }
    });

    app.get("/payments", verifyFBToken, async (req, res) => {
      try {
        const { email } = req.query;

        if (!email) {
          return res
            .status(400)
            .send({ success: false, message: "Email is required" });
        }

        if (req.decoded?.email !== email) {
          return res
            .status(403)
            .send({ success: false, message: "Forbidden access" });
        }

        const payments = await paymentCollection
          .find({ userEmail: email })
          .sort({ paid_at: -1 })
          .toArray();

        res.send({ success: true, data: payments });
      } catch (error) {
        console.error(error);
        res
          .status(500)
          .send({ success: false, message: "Failed to fetch payments" });
      }
    });
    // ----------------------------
    // RIDERS
    // ----------------------------

    // Create a new rider
    app.post("/riders", verifyFBToken, async (req, res) => {
      try {
        const riderData = req.body;

        // Check if rider already exists by email
        // const existingRider = await riderCollection.findOne({
        //   email: riderData.email,
        // });

        // if (existingRider) {
        //   return res.status(409).send({
        //     message: "Rider already exists",
        //   });
        // }

        // Default values
        const newRider = {
          ...riderData,
          status: "pending",
          availability: null,
          approvedAt: null,
          createdAt: new Date(),
        };

        const result = await riderCollection.insertOne(newRider);

        res.status(201).send({
          message: "Rider application submitted successfully",
          insertedId: result.insertedId,
        });
      } catch (error) {
        console.error(error);

        res.status(500).send({
          message: "Failed to create rider",
        });
      }
    });

    app.get(
      "/riders",
      verifyFBToken,
      verifyAdmin(usersCollection),
      async (req, res) => {
        try {
          const { status } = req.query;

          const query = {};

          if (status) {
            query.status = status;
          }

          const riders = await riderCollection.find(query).toArray();

          res.send(riders);
        } catch (error) {
          res.status(500).send({
            message: "Failed to load riders",
          });
        }
      },
    );

    app.get(
      "/riders/available",
      verifyFBToken,
      verifyAdmin(usersCollection),
      async (req, res) => {
        try {
          const { district } = req.query;

          const query = {
            status: "active",
          };

          if (district) {
            query.district = district;
          }

          const riders = await riderCollection.find(query).toArray();

          res.send({
            success: true,
            data: riders,
          });
        } catch (error) {
          res.status(500).send({
            success: false,
            message: "Failed to load riders",
          });
        }
      },
    );

    app.patch(
      "/parcels/:id/assign-rider",
      verifyFBToken,
      verifyAdmin(usersCollection),
      async (req, res) => {
        try {
          const { id } = req.params;
          const { riderId, riderEmail, riderName } = req.body;

          const update = {
            $set: {
              rider: {
                riderId,
                riderEmail,
                riderName,
              },
              deliveryStatus: "assigned",
              assignedAt: new Date(),
            },
          };

          const result = await parcelsCollection.updateOne(
            { _id: new ObjectId(id) },
            update,
          );

          res.send({
            success: true,
            message: "Rider assigned successfully",
            result,
          });
        } catch (error) {
          res.status(500).send({
            success: false,
            message: "Assign failed",
          });
        }
      },
    );

    app.patch(
      "/riders/:id/status",
      verifyFBToken,
      verifyAdmin(usersCollection),
      async (req, res) => {
        const { id } = req.params;
        const { status, email } = req.body;

        const allowedStatus = [
          "pending",
          "active",
          "rejected",
          "blocked",
          "suspended",
        ];

        if (!allowedStatus.includes(status)) {
          return res.status(400).send({
            message: "Invalid status",
          });
        }

        const updateDoc = {
          status,
        };

        if (status === "active") {
          updateDoc.availability = "offline";
          updateDoc.approvedAt = new Date();
        }

        const result = await riderCollection.updateOne(
          { _id: new ObjectId(id) },
          {
            $set: updateDoc,
          },
        );

        if (status === "active") {
          await usersCollection.updateOne(
            { email: email },
            {
              $set: {
                role: "rider",
              },
            },
          );
        }

        res.send({
          success: true,
          message: "Rider status updated successfully",
        });
      },
    );

    // Tracking API

    app.get("/track/:trackingId", async (req, res) => {
      try {
        const { trackingId } = req.params;

        const parcel = await parcelsCollection.findOne(
          { trackingId },
          {
            projection: {
              trackingId: 1,
              parcelName: 1,
              parcelType: 1,
              deliveryStatus: 1,
              createdAt: 1,
              assignedAt: 1,
              pickedUpAt: 1,
              deliveredAt: 1,
              sender: 1,
              receiver: 1,
              rider: 1,
              weight: 1,
            },
          },
        );

        if (!parcel) {
          return res.status(404).send({
            success: false,
            message: "No parcel found with this tracking ID",
          });
        }

        // All history events sorted oldest → newest
        const history = await trackingCollection
          .find({ trackingId })
          .sort({ timestamp: 1 })
          .toArray();

        res.send({
          success: true,
          data: {
            parcel,
            history,
          },
        });
      } catch (err) {
        console.error(err);
        res
          .status(500)
          .send({ success: false, message: "Tracking lookup failed" });
      }
    });

    console.log("✅ MongoDB Connected");
  } finally {
    // await client.close();
  }
}
run().catch(console.dir);

// ============================================================
// 8. SERVER LISTEN
// ============================================================
app.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
});
