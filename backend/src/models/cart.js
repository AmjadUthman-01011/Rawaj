const mongoose = require("mongoose");

const cartItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true
    },

    variantId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    },

    quantity: {
      type: Number,
      required: true,
      default: 1,
      min: 1,
      max: 99,
      validate: {
        validator: Number.isInteger,
        message: "Quantity must be an integer"
      }
    }
  },
  {
    timestamps: true
  }
);

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    guestId: {
      type: String,
      default: null,
      select: false
    },

    items: {
      type: [cartItemSchema],
      default: []
    },

    mergedGuestIds: {
      type: [String],
      default: [],
      select: false
    },

    importIds: {
      type: [String],
      default: []
    },

    expiresAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true,
    optimisticConcurrency: true
  }
);

// A cart must belong to either a user or a guest
cartSchema.pre("validate", function () {
  if (Boolean(this.user) === Boolean(this.guestId)) {
    this.invalidate(
      "user",
      "Cart must belong to either a user or a guest"
    );
  }
});

// One cart per registered user
cartSchema.index(
  { user: 1 },
  {
    unique: true,
    partialFilterExpression: {
      user: { $type: "objectId" }
    }
  }
);

// One cart per guest
cartSchema.index(
  { guestId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      guestId: { $type: "string" }
    }
  }
);

// Automatically delete expired guest carts
cartSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

module.exports = mongoose.model("Cart", cartSchema);