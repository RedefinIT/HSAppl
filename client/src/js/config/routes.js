/**
 * Created by govind on 7/16/16.
 */
import React from 'react';
import { unstable_HistoryRouter as Router, Routes, Route } from 'react-router-dom';
import history from '../RouteHistory';

import Main from '../components/Main';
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

// React Router v6: Use unstable_HistoryRouter to work with custom history object
const routes = (
  <Router history={history}>
    <Routes>
      <Route path="/" element={<Main />}>
        <Route index element={<Browse />} />
        <Route path="items" element={<Items />} />
        <Route path="assets" element={<Documents />} />
        <Route path="browse" element={<Browse />} />
        <Route path="content" element={<Content />} />
        <Route path="photos/photoframe" element={<PhotoFrame />} />
        <Route path="photos" element={<Photos />} />
        <Route path="audios" element={<Audios />} />
        <Route path="videos" element={<Videos />} />
        <Route path="contacts" element={<Contacts />} />
        <Route path="contactinfo" element={<ContactInfo />} />
        <Route path="financials" element={<Accounts />} />
        <Route path="medical" element={<Documents />} />
        <Route path="financialitem" element={<FinancialItem />} />
        <Route path="digitallibrary" element={<DigitalLibrary />} />
        <Route path="bookinfo" element={<BookInfo />} />
        <Route path="documents" element={<Documents />} />
        <Route path="documentview" element={<DocumentView />} />
        <Route path="messages" element={<Messages />} />
        <Route path="activity" element={<Messages />} />
        <Route path="messageitem" element={<MessageItem />} />
        <Route path="travel" element={<Documents />} />
        <Route path="search" element={<Search />} />
        <Route path="directories" element={<Cards />} />
        <Route path="settings" element={<Settings />} />
        <Route path="cloudconnections" element={<CloudConnections />} />
      </Route>
    </Routes>
  </Router>
);

export default routes;