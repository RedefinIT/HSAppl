import React, {Component} from "react";

/**
 * Created by govind on 7/23/16.
 */

const FileUpload = require('react-fileupload');
import {fileServerBaseURL} from '../../Api';

class HSFileUpload extends Component{

  static defaultProps = {
    text: 'Welcome home from props!'
  }

  constructor(props) {
    super(props);

    console.log("HSFileUpload constructor: ", this.props.caption);
    console.log("HSFileUpload constructor: ", this.props.context);

    const baseUrl = fileServerBaseURL() + 'upload';

    console.log("HSFileUpload baseURL: ", baseUrl);

    // Bind methods
    this.uploadProgress = this.uploadProgress.bind(this);
    this.uploadSuccess = this.uploadSuccess.bind(this);
    this.uploadError = this.uploadError.bind(this);
    this.uploadFail = this.uploadFail.bind(this);
    this._beforeUpload = this._beforeUpload.bind(this);

    this.state = {
      options: {
        baseUrl: baseUrl,
        param:{
          fid:0,
          context: JSON.stringify(this.props.context)
        },
        chooseAndUpload: true,
        fileFieldName : 'file',
        paramAddToField : {context: JSON.stringify(this.props.context)},
        beforeUpload: this._beforeUpload,
        uploading: this.uploadProgress,
        uploadSuccess: this.uploadSuccess,
        uploadError: this.uploadError,
        uploadFail: this.uploadFail,
        multiple:true
      }
    };
  }

  uploadProgress (progress){
    console.log('loading...',progress);
  }

  uploadSuccess (resp){
    console.log('upload success: ', resp);
  }
  uploadError (err){
    console.log('uploadError: ', err)
    console.log('uploadError: ', err.message)
  }
  uploadFail (resp){
    console.log('uploadFail: ', resp)

  }

  _beforeUpload(files, mill) {

    console.log("HSFileUpload beforeUpload, ", this.state.options);
    return true;

    //console.log(mill);
    //console.log(files);
    //console.log(files[0]);
    //console.log(typeof files);
    //if(typeof files === string) {
    //  console.log("returning true1");
    //  return true;
    //}
    //if(files[0].size<1024*1024*20){
    //  files[0].mill = mill;
    //  console.log("returning true");
    //  return true;
    //}
    //console.log("returning false");
    //return false;
  }

  /*
   * This function will be called right after the component mounting on DOM
   * */
  componentDidMount () {
    console.log("HSFileUpload componentDidMount: ");
  }


  componentWillUnmount () {

  }

  render () {

    // console.log("HSFileUpload render: ", this.props);
    console.log("HSFileUpload render: ", this.props.caption);
    // console.log("HSFileUpload render this.state.options: ", this.state.options);

    return (
      <FileUpload options={this.state.options}>
        <div className="large ui icon button" ref="chooseAndUpload"><i className="upload icon"></i>{this.props.caption}</div>
      </FileUpload>
    );
    //return (
    //  <FileUploadProgress key='ex1' url='http://localhost:3000/api/upload'
    //                      onProgress={(e, request, progress) => {console.log('progress', e, request, progress);}}
    //                      onLoad={ (e, request) => {console.log('load', e, request);}}
    //                      onError={ (e, request) => {console.log('error', e, request);}}
    //                      onAbort={ (e, request) => {console.log('abort', e, request);}}
    //  />
    //);
  }
};

export default HSFileUpload;