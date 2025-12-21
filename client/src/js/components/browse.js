/**
 * Created by govind on 9/19/16.
 */


import React, {Component} from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';

import {indexNav} from '../actions/indexactions';
import {getFileBaseURL} from '../Api';
const HSFileUpload = require('./hsfileupload/hsfileupload');

// Configuration for category cards
const CATEGORY_CARDS = [
  { name: 'contacts', title: 'Contacts', image: 'contacts.png', count: 'Count 123' },
  { name: 'photos', title: 'Photos', image: 'photos.png', count: 'Count 123' },
  { name: 'audios', title: 'Audios and Music', image: 'Music.jpg', count: 'Count 123' },
  { name: 'videos', title: 'Videos and Movies', image: 'Videos.jpg', count: 'Count 123' },
  { name: 'digitallibrary', title: 'Digital Library', image: 'DigitalLibrary.png', count: 'Count 123' },
  { name: 'financials', title: 'Financials', image: 'Financials.png', count: 'Count 123' },
  { name: 'medical', title: 'Medical Records', image: 'medical_records.png', count: 'Count 123' },
  { name: 'travel', title: 'Travel', image: 'travel.jpg', count: 'Count 123' },
  { name: 'assets', title: 'Assets', image: 'Assets.jpg', count: 'Count 123' },
  { name: 'unknown', title: 'Unknown', image: 'Unknown.jpg', count: '' },
  { name: 'settings', title: 'Settings', image: 'Settings.png', count: '' }
];

// Categories that require directory navigation
const DIRECTORY_CATEGORIES = ['photos', 'digitallibrary', 'medical', 'travel', 'assets'];

class Browse extends Component {

  constructor(props) {
    super(props);
    console.log("Browse");

    this.onTileClick= this.onTileClick.bind(this);
    this._onSearchChange = this._onSearchChange.bind(this);
    this._onSearchClick = this._onSearchClick.bind(this);
    this._onSearchEnter = this._onSearchEnter.bind(this);

    this.state = {search: "", query: {}, selection: -1};
  }

  _onSearchChange (event) {
    console.log("Main: _onChange: ", event.target.value);
    console.log("Main: this.state: ", this.state);
    this.setState({search: event.target.value});
  }


  _onSearchClick (event) {
    console.log("Main: _onSearchClick: event: ", event.target);
    console.log("Main: _onSearchClick: this.state: ", this.state);

    this.props.dispatch(indexNav("search", "search", {search: this.state.search}));
  }

  _onSearchEnter (event) {
    console.log("Main: _onSearchEnter: event: ", event.target);
    console.log("Main: _onSearchEnter: event key: ", event.key);
    if(event.key === 'Enter') {
      this.props.dispatch(indexNav("/search", "search", {}));
    }
  }

  onTileClick (event) {
    console.log("on tile click: ", event.target);
    console.log("on tile click: ", event.target.getAttribute('name'));

    const categoryName = event.target.getAttribute('name');

    if (DIRECTORY_CATEGORIES.includes(categoryName)) {
      // Categories that require directory navigation
      this.props.dispatch(indexNav('/directories', 'directories', {"category": categoryName}));
    } else {
      this.props.dispatch(indexNav(categoryName, categoryName));
    }
  }

  renderCard(card) {
    return (
      <div className="ui link card" key={card.name}>
        <div className="image tiny">
          <img
            src={getFileBaseURL("system") + card.image}
            className="ui fluid floated small image"
            name={card.name}
            alt={card.title}
          />
        </div>
        <div className="content">
          <div className="header">{card.title}</div>
          <div className="meta">
            <span className="category">{card.count}</span>
          </div>
          <div className="description">
            <p></p>
          </div>
        </div>
      </div>
    );
  }

  render () {

    // const { store } = this.context;

    console.log("Browse: this.state: ", this.state);
    console.log("Browse: this.props.index: ", this.props.index);

    return (
      // <div className="ui container stacked segment"  >
      <div >
        <div className="ui container">
          <div className="column">
            <a>
              <HSFileUpload caption="Upload Files" tag="generic"/>
            </a>
            <a className="ui icon fluid input">
              <i className="inverted circular search link icon" onClick={this._onSearchClick}></i>
              <input placeholder="Global Search..." type="text" onKeyPress={this._onSearchEnter}  onChange={this._onSearchChange}></input>
            </a>
          </div>
        </div>
        <div className="ui link cards" onClick={this.onTileClick}>
          {CATEGORY_CARDS.map(card => this.renderCard(card))}
        </div>
        </div>
    );
  }

}

Browse.contextTypes = {
  store: PropTypes.object
};

Browse.propTypes = {
  browseitem1: PropTypes.shape({
    category: PropTypes.oneOfType([
      PropTypes.string,
      PropTypes.arrayOf(PropTypes.string)
    ]),
    label: PropTypes.string,
    view: PropTypes.string.isRequired,
    result: {
      item: PropTypes.arrayOf(PropTypes.object),
    },
    addRoute: PropTypes.string
  }).isRequired,
  dispatch: PropTypes.func.isRequired
};

const mapStateToProps = (state, props) => {
  const category = 'browse';

  return {
    category: category,
    index: state.index.getIn(['categories', category])
  };
};


export default connect(mapStateToProps)(Browse);