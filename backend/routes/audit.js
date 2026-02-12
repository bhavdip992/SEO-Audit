import express from "express";
import axios from "axios";
import * as cheerio from 'cheerio';
import Audit from "../models/audit.js";
const router = express.Router();

// POST /audit: start SEO audit for a URL
router.post('/', async (req, res) => {
    let { url } = req.body;
    if (!url) {
        return res.status(400).json({ error: 'Missing URL' });
    }
    // Add protocol if missing
    if (!/^https?:\/\//i.test(url)) {
        url = 'http://' + url;
    }
    url = String(url)
        .replace(/[\u200B-\u200D\uFEFF]/g, '')        // invisible unicode
        .replace(/[“”‘’]/g, '"')                      // smart quotes
        .replace(/\s+/g, '')                          // internal spaces
        .trim();

    if (!/^https?:\/\//i.test(url)) {
        url = 'http://' + url;
    }

    console.log('Sanitized URL:', JSON.stringify(url));

    try {
        new URL(url); // should NOT throw now
    } catch (err) {
        console.error('Still invalid URL:', url, err.message);
        return res.status(400).json({ error: 'Invalid URL' });
    }
    const baseUrl = new URL(url).origin;

    const audit = new Audit({ url });
    await audit.save();

    const pages = [];
    const visited = new Set();
    const toVisit = [url];

    while (toVisit.length) {
        const currentUrl = toVisit.pop();
        if (visited.has(currentUrl)) continue;
        visited.add(currentUrl);

        let response;
        try {
            response = await axios.get(currentUrl);
        } catch (error) {
            // Record pages that could not be fetched
            pages.push({
                url: currentUrl,
                httpStatus: error.response ? error.response.status : 500
            });
            continue;
        }

        const html = response.data;
        const status = response.status;
        const $ = cheerio.load(html);

        // Title tag
        const titleText = $('head title').text() || '';
        const titleExists = titleText.length > 0;
        const titleLength = titleText.length;
        const titleOk = titleExists && titleLength >= 30 && titleLength <= 65;

        // Meta description
        const metaDesc = $('head meta[name="description"]').attr('content') || '';
        const metaExists = metaDesc.length > 0;
        const metaLength = metaDesc.length;
        const metaOk = metaExists && metaLength >= 70 && metaLength <= 160;

        // H1 count
        const h1Count = $('h1').length;
        const h1Ok = (h1Count === 1);

        // Canonical tag
        const canonical = $('head link[rel="canonical"]').length > 0;

        // Noindex tag
        const robots = $('head meta[name="robots"]').attr('content') || '';
        const noindex = robots.toLowerCase().includes('noindex');

        // Page size (bytes)
        const pageSize = Buffer.byteLength(html, 'utf8');
        const pageSizeOk = pageSize <= 2 * 1024 * 1024; // 2MB

        // Count internal links
        let internalCount = 0;
        $('a[href]').each((_, el) => {
            const href = $(el).attr('href');
            if (!href) return;
            // ignore links like anchors or javascript
            if (href.startsWith('#') || href.startsWith('javascript:') || href.startsWith('mailto:')) return;
            try {
                const absUrl = new URL(href, currentUrl).href;
                if (new URL(absUrl).origin === baseUrl) {
                    internalCount++;
                }
            } catch {
                // ignore invalid URLs
            }
        });

        // Add this page's data
        pages.push({
            url: currentUrl,
            httpStatus: status,
            titleExists,
            titleLength,
            titleOk,
            metaDescriptionExists: metaExists,
            metaDescriptionLength: metaLength,
            metaDescriptionOk: metaOk,
            h1Count,
            h1Ok,
            canonical,
            noindex,
            pageSize,
            pageSizeOk,
            internalLinkCount: internalCount
        });

        // Follow internal links in <nav>
        $('nav a[href]').each((_, el) => {
            const href = $(el).attr('href');
            if (!href) return;
            try {
                const nextUrl = new URL(href, currentUrl).href;
                if (new URL(nextUrl).origin === baseUrl && !visited.has(nextUrl)) {
                    toVisit.push(nextUrl);
                }
            } catch {
                // skip invalid
            }
        });
    }

    // Compute summary of issues
    const summary = {
        totalPages: pages.length, issues: {
            title: 0,
            metaDescription: 0,
            h1Count: 0,
            canonical: 0,
            noindex: 0,
            status: 0,
            pageSize: 0
        }
    };

    pages.forEach(page => {
        if (!page.titleExists || !page.titleOk) summary.issues.title++;
        if (!page.metaDescriptionExists || !page.metaDescriptionOk) summary.issues.metaDescription++;
        if (!page.h1Ok) summary.issues.h1Count++;
        if (!page.canonical) summary.issues.canonical++;
        if (page.noindex) summary.issues.noindex++;
        if (page.httpStatus !== 200) summary.issues.status++;
        if (!page.pageSizeOk) summary.issues.pageSize++;
    });

    audit.pages = pages;
    audit.summary = summary;
    await audit.save();

    res.status(201).json({ auditId: audit._id });
});

// GET /audit/:id: retrieve audit results
router.get('/:id', async (req, res) => {
    try {
        const audit = await Audit.findById(req.params.id).lean();
        if (!audit) {
            return res.status(404).json({ error: 'Audit not found' });
        }
        res.json(audit);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});


export default router;