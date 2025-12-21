import React, { Component } from "react";
import PropTypes from 'prop-types';
import { fileServerBaseURL } from '../../Api';

/**
 * HSFileUpload Component
 * File upload component using react-fileupload library
 * Created by govind on 7/23/16.
 * Updated for React 18 compatibility
 */

class HSFileUpload extends Component {

  static defaultProps = {
    caption: 'Upload Files',
    tag: 'generic',
    context: {}
  }

  static propTypes = {
    caption: PropTypes.string,
    tag: PropTypes.string,
    context: PropTypes.object
  }

  constructor(props) {
    super(props);

    console.log("HSFileUpload constructor");
    console.log("  caption:", this.props.caption);
    console.log("  tag:", this.props.tag);
    console.log("  context:", this.props.context);

    // Create ref for the upload button
    this.uploadButtonRef = React.createRef();

    // Bind methods
    this.uploadProgress = this.uploadProgress.bind(this);
    this.uploadSuccess = this.uploadSuccess.bind(this);
    this.uploadError = this.uploadError.bind(this);
    this.uploadFail = this.uploadFail.bind(this);
    this._beforeUpload = this._beforeUpload.bind(this);

    // Initialize state with upload options
    const baseUrl = fileServerBaseURL() + 'upload';
    const contextString = this.props.context ? JSON.stringify(this.props.context) : '{}';

    console.log("  baseURL:", baseUrl);

    this.state = {
      options: {
        baseUrl: baseUrl,
        param: {
          fid: 0,
          context: contextString
        },
        chooseAndUpload: true,
        fileFieldName: 'file',
        paramAddToField: {
          context: contextString
        },
        beforeUpload: this._beforeUpload,
        uploading: this.uploadProgress,
        uploadSuccess: this.uploadSuccess,
        uploadError: this.uploadError,
        uploadFail: this.uploadFail,
        multiple: true
      }
    };
  }

  uploadProgress(progress) {
    console.log('HSFileUpload: Upload progress...', progress);
  }

  uploadSuccess(resp) {
    console.log('HSFileUpload: Upload success:', resp);
    // You can dispatch a Redux action here or update parent component
  }

  uploadError(err) {
    console.error('HSFileUpload: Upload error:', err);
    if (err && err.message) {
      console.error('  Error message:', err.message);
    }
  }

  uploadFail(resp) {
    console.error('HSFileUpload: Upload failed:', resp);
  }

  _beforeUpload(files, mill) {
    console.log("HSFileUpload: Before upload");
    console.log("  Files:", files);

    // Add validation logic here if needed
    // For example, check file size, type, etc.

    return true;
  }

  componentDidMount() {
    console.log("HSFileUpload: Component mounted");
  }

  componentWillUnmount() {
    console.log("HSFileUpload: Component will unmount");
  }

  render() {
    console.log("HSFileUpload: Rendering with caption:", this.props.caption);

    // Lazy load FileUpload to avoid blocking initial render
    let FileUpload;
    try {
      FileUpload = require('react-fileupload');
    } catch (error) {
      console.error("HSFileUpload: Failed to load react-fileupload:", error);
      // Fallback UI if FileUpload library fails to load
      return (
        <div className="large ui icon button disabled">
          <i className="upload icon"></i>
          {this.props.caption}
        </div>
      );
    }

    return (
      <FileUpload options={this.state.options}>
        <div
          className="large ui icon button"
          ref={this.uploadButtonRef}
        >
          <i className="upload icon"></i>
          {this.props.caption}
        </div>
      </FileUpload>
    );
  }
}

export default HSFileUpload;
