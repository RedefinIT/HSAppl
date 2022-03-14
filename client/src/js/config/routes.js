/**
 * Created by govind on 7/16/16.
 */
const React = require('react');
import {BrowserRouter as Router, Routes, Route} from 'react-router-dom';
// const ReactRouter = require('react-router-dom');
// const Router = ReactRouter.Router;
// const Route = ReactRouter.Route;
// const IndexRoute = ReactRouter.IndexRoute;
const Main = require('../components/Main');
import Travel from '../components/FolderView';
import Assets from '../components/assets/assets';
import Financials from '../components/financials/financials';
import Accounts from '../components/financials/accounts';
import Browse from '../components/browse';
import Content from '../components/Content';
import Audios from '../components/audios/audios';
import Videos from '../components/videos/videos';
import Photos from '../components/photos/photos';
import PhotoFrame from '../components/photos/photoframe';
import Contacts from '../components/contacts/contacts';
import ContactInfo from '../components/contacts/contactinfo';
import FinancialItem from '../components/financials/financialitem';
import DigitalLibrary from '../components/digitallibrary/digitallibrary';
import BookInfo from '../components/digitallibrary/bookinfo';
import Messages from "../components/messages/messages";
import MessageItem from '../components/messages/messageitem';
import Search from '../components/search/Search';
import Cards from '../components/cards';
import Settings from '../components/settings/settings';
import CloudConnections from '../components/settings/cloudconnections';
import Documents from '../components/documents/documents';
import DocumentView from '../components/documents/documentview';


import Items from '../components/items';
import history from '../RouteHistory';

// var routes = (
//   <Router history={browserHistory}>
//     <Route path='/' component={Main}>
//       <IndexRoute component={Home} />
//       <Route path='/photos' component={Photos} />
//       <Route path='/photoframe' component={PhotoFrame} />
//       <Route path='/contacts' component={Contacts} />
//     </Route>
//   </Router>
// );
const routes = (
  <Router history={history}>
    <Routes>
    <Route path='/' element={<Main/>} >
      {/*<IndexRoute component={Browse} />*/}
      <Route path='items' element={<Items/>} />
      <Route path='assets' element={<Documents/>} />
      <Route path='browse' element={<Browse/>} />
      <Route path='content' element={<Content/>} />
      <Route path='/photos/photoframe' view="fullview" element={<PhotoFrame/>} />
      <Route path='/photos' element={<Photos/>}/>
      {/*<Route path='audios' component={Audios} />*/}
      {/*<Route path='videos' component={Videos} />*/}
      {/*<Route path='contacts' component={Contacts} />*/}
      {/*<Route path='contactinfo' component={ContactInfo} />*/}
      {/*<Route path='financials' component={Accounts} />*/}
      {/*<Route path='medical' component={Documents} />*/}
      {/*<Route path='financialitem' component={FinancialItem} />*/}
      {/*<Route path='digitallibrary' component={DigitalLibrary} />*/}
      {/*<Route path='bookinfo' component={BookInfo} />*/}
      {/*<Route path='documents' component={Documents} />*/}
      {/*<Route path='documentview' component={DocumentView} />*/}
      {/*<Route path='messages' component={Messages} />*/}
      {/*<Route path='activity' component={Messages} />*/}
      {/*<Route path='messageitem' component={MessageItem} />*/}
      {/*<Route path='travel' component={Documents} />*/}
      {/*<Route path='search' component={Search} />*/}
      {/*<Route path='directories' component={Cards} />*/}
      {/*<Route path='settings' component={Settings} />*/}
      {/*<Route path='cloudconnections' component={CloudConnections} />*/}
    </Route>
    </Routes>
  </Router>
);

export default routes;
// module.exports = routes;