import mongoose from "mongoose";
const Schema = mongoose.Schema;

const PageSchema = new Schema({
    url: String,
    httpStatus: Number,
    titleExists: Boolean,
    titleLength: Number,
    titleOk: Boolean,
    metaDescriptionExists: Boolean,
    metaDescriptionLength: Number,
    metaDescriptionOk: Boolean,
    h1Count: Number,
    h1Ok: Boolean,
    canonical: Boolean,
    noindex: Boolean,
    pageSize: Number,
    pageSizeOk: Boolean,
    internalLinkCount: Number
});

const AuditSchema = new Schema({
    url: String,
    createdAt: { type: Date, default: Date.now },
    pages: [PageSchema],
    summary: {
        totalPages: Number,
        issues: {
            title: Number,
            metaDescription: Number,
            h1Count: Number,
            canonical: Number,
            noindex: Number,
            status: Number,
            pageSize: Number
        }
    }
});

const Audit = mongoose.model('Audit', AuditSchema);
export default Audit;