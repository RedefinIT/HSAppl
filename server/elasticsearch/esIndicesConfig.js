'use strict';

// ZincSearch index configurations
// Note: ZincSearch has simplified settings compared to Elasticsearch
const hsIndices = {
    'messages': {
        'index': 'messages',
        'body': {
            'mappings': {
                'date': { 'type': 'date' },
                'subject': { 'type': 'text' },
                'from': { 'type': 'text' },
                'to': { 'type': 'text' }
            }
        }
    },
    'accounts': {
        'index': 'accounts',
        'body': {
            'mappings': {}
        }
    },
    'settings': {
        'index': 'settings',
        'body': {
            'mappings': {}
        }
    },
    'contacts': {
        'index': 'contacts',
        'body': {
            'mappings': {}
        }
    },
    'financialaccounts': {
        'index': 'financialaccounts',
        'body': {
            'mappings': {}
        }
    },
    'directories': {
        'index': 'directories',
        'body': {
            'mappings': {
                'show_order': { 'type': 'numeric' },
                'default_caption': { 'type': 'text' },
                'name': { 'type': 'text' },
                'category': { 'type': 'keyword' }
            }
        }
    },
    'stagedFiles': {
        'index': 'stagedFiles',
        'body': {
            'mappings': {
                'status': { 'type': 'keyword' }
            }
        }
    }
};

// ZincSearch doesn't support custom analyzers in the same way as Elasticsearch
// It has built-in analyzers: standard, simple, keyword, etc.
// You'll need to handle text analysis at the application level if needed
const defaultAnalysis = {
    note: 'ZincSearch uses built-in analyzers. Custom analyzers not supported.'
};

exports.hsIndices = hsIndices;
exports.defaultAnalysis = defaultAnalysis;