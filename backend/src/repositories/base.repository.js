class BaseRepository {
  constructor(model) {
    this.model = model;
  }

  create(payload) {
    return this.model.create(payload);
  }

  findOne(filter = {}, options = {}) {
    return this.model.findOne(filter, null, options);
  }

  findById(id, options = {}) {
    return this.model.findById(id, null, options);
  }

  findMany(filter = {}, options = {}) {
    const {
      sort = { createdAt: -1 },
      skip = 0,
      limit = 20,
      select = null,
      populate = null,
      lean = true
    } = options;

    let query = this.model.find(filter).sort(sort).skip(skip).limit(limit);

    if (select) {
      query = query.select(select);
    }

    if (populate) {
      query = query.populate(populate);
    }

    if (lean) {
      query = query.lean();
    }

    return query;
  }

  updateOne(filter, payload, options = {}) {
    return this.model.findOneAndUpdate(filter, payload, {
      new: true,
      runValidators: true,
      ...options
    });
  }

  deleteOne(filter) {
    return this.model.findOneAndDelete(filter);
  }

  count(filter = {}) {
    return this.model.countDocuments(filter);
  }
}

module.exports = BaseRepository;
