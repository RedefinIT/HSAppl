/**
 * ZincSearch Client Module
 * Ported from Elasticsearch to ZincSearch
 */

'use strict';

const axios = require('axios');
const zincIndicesConfig = require('./esIndicesConfig');
const Const = require('../common/const');
const errors = require('../common/error');
const _ = require('lodash');

const ZINC_URL = process.env.ZINC_URL || 'http://localhost:9200';
const ZINC_USER = process.env.ZINC_USER || 'admin';
const ZINC_PASSWORD = process.env.ZINC_PASSWORD || 'PASSWORD-MISSING';

// Create axios instance with auth
const _client = axios.create({
    baseURL: ZINC_URL,
    auth: {
        username: ZINC_USER,
        password: ZINC_PASSWORD
    },
    headers: {
        'Content-Type': 'application/json'
    }
});

const MAX_RESULT_WINDOW = 10000;

// Exports
exports.getFilterItems = getFilterItems;
exports.getItems = getItems;
exports.deleteItem = deleteItem;
exports.createIndex = createIndex;
exports.initIndices = initIndices;
exports.stageNewFiles = stageNewFiles;
exports.addItem = addItem;
exports.getItem = getItem;
exports.updateItem = updateItem;
exports.getIndexForCategory = getIndexForCategory;
exports.getListFieldsForCategory = getListFieldsForCategory;
exports.getZincClient = getZincClient;

/**
 * Create a single index
 */
async function createIndex(indexDef) {
    try {
        const payload = {
            name: indexDef.index,
            storage_type: 'disk',
            mappings: {
                properties: indexDef.body.mappings || {}
            }
        };

        const response = await _client.post('/api/index', payload);
        console.log('ZincClient: Index created:', indexDef.index);
        return response.data;
    } catch (error) {
        // Check if index already exists (409 conflict)
        if (error.response && error.response.status === 409) {
            console.log('ZincClient: Index already exists:', indexDef.index);
            return { message: 'Index already exists', index: indexDef.index };
        }
        console.error('ZincClient: createIndex error:', error.message);
        throw error;
    }
}

/**
 * Check if index exists
 */
async function indexExists(indexName) {
    try {
        const response = await _client.get(`/api/index/${indexName}`);
        return response.status === 200;
    } catch (error) {
        if (error.response && error.response.status === 404) {
            return false;
        }
        throw error;
    }
}

/**
 * Initialize all indices
 */
async function initIndices(allIndices, callback) {
    try {
        const promises = _.map(allIndices, async (indexSetting) => {
            try {
                // Check if index exists
                const exists = await indexExists(indexSetting.index);

                if (!exists) {
                    console.log('ZincClient: initIndices creating index:', indexSetting.index);
                    return await createIndex(indexSetting);
                }
                console.log('ZincClient: Index already exists:', indexSetting.index);
                return { message: 'Index already exists', index: indexSetting.index };
            } catch (err) {
                console.error(`ZincClient: Error with index ${indexSetting.index}:`, err.message);
                throw err;
            }
        });

        const results = await Promise.all(promises);
        console.log('ZincClient: initIndices completed:', results.length, 'indices processed');
        if (callback) callback(null, results);
        return results;
    } catch (err) {
        console.error('ZincClient: initIndices failed:', err.message);
        if (callback) callback(err);
        throw err;
    }
}

/**
 * Stage new files
 */
async function stageNewFiles(id, filedata, callback1) {
    console.log('ZincClient: stageNewFiles filedata:', filedata);

    try {
        const data = {
            ...filedata,
            status: 'unstaged'
        };

        console.log('ZincClient: stageNewFiles data:', data);

        const response = await _client.post('/api/stagedFiles/_doc', data);

        if (callback1) callback1(null, response.data);
        return response.data;
    } catch (error) {
        console.error('ZincClient: stageNewFiles error:', error.message);
        if (callback1) callback1(error);
        throw error;
    }
}

/**
 * Get multiple items with search query
 */
async function getItems(index, params, body, fields, callback1) {
    console.log('ZincClient: getItems: index:', index);
    console.log('ZincClient: getItems: params:', params);
    console.log('ZincClient: getItems: body:', JSON.stringify(body));

    let indexName = index;
    if (index === 'digitallibrary') {
        indexName = 'documents';
    }

    try {
        // Build ZincSearch query
        const zincQuery = buildZincQuery(body, params, fields);

        console.log('ZincClient: getItems query:', JSON.stringify(zincQuery));

        const response = await _client.post(`/api/${indexName}/_search`, zincQuery);

        // Transform response to match Elasticsearch format
        const hits = response.data.hits || {};
        const result = {
            total: hits.total?.value || 0,
            count: hits.hits?.length || 0,
            items: (hits.hits || []).map((item) => {
                const returnItem = item._source || {};
                returnItem['id'] = item._id;
                return returnItem;
            })
        };

        console.log('ZincClient: getItems: result count:', result.count);
        if (callback1) callback1(null, result);
        return result;
    } catch (err) {
        console.error('ZincClient: getItems error:', err.message);
        if (callback1) callback1(err);
        throw err;
    }
}

/**
 * Build ZincSearch query from Elasticsearch body
 */
function buildZincQuery(esBody, params, fields) {
    const zincQuery = {
        search_type: 'matchall',
        from: params.from || 0,
        size: params.size || 10,
        max_results: params.size || 10
    };

    // Add _source filtering if fields specified
    if (fields && fields.length > 0 && fields[0] !== '') {
        zincQuery._source = fields;
    }

    // Handle match query
    if (esBody.query) {
        if (esBody.query.match) {
            const matchField = Object.keys(esBody.query.match)[0];
            const matchValue = esBody.query.match[matchField];

            zincQuery.search_type = 'match';
            zincQuery.query = {
                term: String(matchValue),
                field: matchField
            };
        }
        // Handle match_all query
        else if (esBody.query.match_all) {
            zincQuery.search_type = 'matchall';
        }
        // Handle bool query
        else if (esBody.query.bool) {
            const converted = convertBoolQuery(esBody.query.bool);
            zincQuery.search_type = converted.search_type;
            zincQuery.query = converted.query;
        }
    }

    // Handle sorting
    if (esBody.sort && Array.isArray(esBody.sort)) {
        zincQuery.sort_fields = esBody.sort.map(sortItem => {
            const field = Object.keys(sortItem)[0];
            const order = sortItem[field];
            return order === 'desc' ? `-${field}` : field;
        });
    }

    return zincQuery;
}

/**
 * Convert Elasticsearch bool query to ZincSearch format
 */
function convertBoolQuery(boolQuery) {
    // ZincSearch uses a simpler query structure
    if (boolQuery.must && Array.isArray(boolQuery.must) && boolQuery.must.length > 0) {
        return convertSingleQuery(boolQuery.must[0]);
    }
    if (boolQuery.should && Array.isArray(boolQuery.should) && boolQuery.should.length > 0) {
        return convertSingleQuery(boolQuery.should[0]);
    }

    // Default fallback
    return { search_type: 'matchall' };
}

function convertSingleQuery(query) {
    if (query.match) {
        const field = Object.keys(query.match)[0];
        return {
            search_type: 'match',
            query: {
                term: String(query.match[field]),
                field: field
            }
        };
    }
    return { search_type: 'matchall' };
}

/**
 * Get filter items for a field (aggregations)
 */
async function getFilterItems(index, field1, callback1) {
    try {
        const searchQuery = {
            search_type: 'matchall',
            from: 0,
            max_results: 0,  // We only want aggregations
            aggs: {
                result: {
                    terms: {
                        field: field1,
                        size: 1000
                    }
                }
            }
        };

        const response = await _client.post(`/api/${index}/_search`, searchQuery);

        const buckets = response.data.aggregations?.result?.buckets || [];
        const res1 = buckets.map(bucket => bucket.key);

        console.log('ZincClient: getFilterItems results:', res1.length, 'items');
        if (callback1) callback1(res1);
        return res1;
    } catch (err) {
        console.error('ZincClient: getFilterItems error:', err.message);
        if (callback1) callback1(null);
        throw err;
    }
}

/**
 * Add a single document
 */
async function addItem(index, data, id, callback1) {
    console.log('ZincClient: addItem index:', index);
    console.log('ZincClient: addItem id:', id);

    try {
        let response;

        if (id) {
            // PUT with specific ID
            response = await _client.put(`/api/${index}/_doc/${id}`, data);
        } else {
            // POST without ID (auto-generated)
            response = await _client.post(`/api/${index}/_doc`, data);
        }

        console.log('ZincClient: addItem success');
        if (callback1) callback1(null, response.data);
        return response.data;
    } catch (error) {
        console.error('ZincClient: addItem error:', error.message);
        if (callback1) callback1(error);
        throw error;
    }
}

/**
 * Get a single document by ID
 */
async function getItem(index, id, callback1) {
    console.log('ZincClient: getItem index:', index);
    console.log('ZincClient: getItem id:', id);

    try {
        // Search for the specific document by ID
        const searchQuery = {
            search_type: 'querystring',
            query: {
                term: `_id:"${id}"`
            },
            from: 0,
            max_results: 1
        };

        const response = await _client.post(`/api/${index}/_search`, searchQuery);
        const document = response.data.hits?.hits?.[0]?._source || null;

        console.log('ZincClient: getItem found:', document ? 'yes' : 'no');
        if (callback1) callback1(null, document);
        return document;
    } catch (error) {
        console.error('ZincClient: getItem error:', error.message);
        if (callback1) callback1(error);
        throw error;
    }
}

/**
 * Update a document
 */
async function updateItem(index, data, id, callback1) {
    console.log('ZincClient: updateItem index:', index);
    console.log('ZincClient: updateItem id:', id);

    try {
        // In ZincSearch, update is done via PUT (upsert behavior)
        const response = await _client.put(`/api/${index}/_doc/${id}`, data);

        console.log('ZincClient: updateItem success');
        if (callback1) callback1(null, response.data);
        return response.data;
    } catch (error) {
        console.error('ZincClient: updateItem error:', error.message);
        if (callback1) callback1(error);
        throw error;
    }
}

/**
 * Delete a document
 */
async function deleteItem(index, id, callback1) {
    console.log('ZincClient: deleteItem: id:', id);

    if (!id) {
        const error = new Error('Document ID is required');
        if (callback1) callback1(error);
        throw error;
    }

    try {
        const response = await _client.delete(`/api/${index}/_doc/${id}`);

        console.log('ZincClient: deleteItem success');
        if (callback1) callback1(null, response.data);
        return response.data;
    } catch (error) {
        console.error('ZincClient: deleteItem error:', error.message);
        if (callback1) callback1(error);
        throw error;
    }
}

/**
 * Get the ZincSearch client instance
 */
function getZincClient() {
    return _client;
}

/**
 * Get index name for category
 */
function getIndexForCategory(category, directory) {
    let index = '';

    if (category === 'photos') {
        if (directory === 'unprocessed') {
            index = 'sm_objectstoreindex_staging';
        } else {
            index = 'sm_objectstoreindex_media1';
        }
    } else if (category === 'digitallibrary') {
        index = 'sm_objectstoreindex_docs';
    } else if (category === 'documents') {
        index = 'sm_objectstoreindex_docs';
    } else if (category === 'financials') {
        index = 'financials';
    } else if (category === 'cards') {
        index = 'cards';
    } else if (category === 'settings') {
        index = 'settings';
    } else {
        index = category;
    }

    return index;
}

/**
 * Get list fields for category
 */
function getListFieldsForCategory(category) {
    console.log('ZincClient: getListFieldsForCategory:', category);

    if (category === 'photos') {
        return ['_id', 'id', 'container', 'file_date', 'orgfilename', 'mimetype'];
    } else if (category === 'directories') {
        return ['show_order', 'default_caption', '_id', 'disp_imageid', 'name', 'category'];
    } else if (category === 'digitallibrary') {
        return ['_id', 'id', 'container', 'file_date', 'orgfilename', 'mimetype', 'metadata*'];
    } else if (category === 'medical') {
        return ['_id', 'id', 'container', 'file_date', 'orgfilename', 'mimetype', 'metadata*'];
    } else if (category === 'travel') {
        return ['_id', 'id', 'container', 'file_date', 'orgfilename', 'mimetype', 'metadata*'];
    } else if (category === 'assets') {
        return ['_id', 'id', 'container', 'file_date', 'orgfilename', 'mimetype', 'metadata*'];
    } else if (category === 'financials') {
        return ['_id', 'id', 'accountname', 'bankname', 'accountnumber', 'accounttype', 'accountholdername*'];
    } else if (category === 'messages') {
        return ['_id', 'id', 'date', 'subject', 'from', 'to'];
    } else {
        // By default get all fields if not known type
        return [];
    }
}