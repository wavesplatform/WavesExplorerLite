import React from 'react';
import {BrowserRouter, Outlet, Route, Routes} from "react-router";

import '../styles/main.scss';
import ScrollToTop from 'react-scroll-up';

import {routeBuilder, routeParamsBuilder} from './shared/Routing';
import ServiceFactory from './services/ServiceFactory';
import {TOOLTIP_ID} from './shared/constants';
import Tooltip from './components/Tooltip';
import Search from './Search';
import Header from './Header';
import NavBar from './NavBar';
import {withRouter} from "./withRouter";

const routeParams = routeParamsBuilder(ServiceFactory.global().configurationService().all());
const routes = routeBuilder(routeParams.networkId);
const lazyPage = loadPage => async () => {
    const {default: Component} = await loadPage();
    return {Component};
};

ServiceFactory.global().errorReportingService().initialize();
ServiceFactory.global().analyticsService().initialize();

class AppContainer extends React.Component {
    state = {
        mobileMenuVisible: null,
    };

    handleMobileMenuToggle = () => {
        this.setState({mobileMenuVisible: !this.state.mobileMenuVisible});
    };

    render() {
        const isVisible = this.state.mobileMenuVisible;
        const isAnimated = isVisible != null;
        let wrapperClassName = 'wrapper' + (isVisible ? ' show' : '') + (isAnimated ? ' animated' : '');

        return (
            <div>
                <div className={wrapperClassName}>
                    <Header onMenuToggle={this.handleMobileMenuToggle}>
                        <Search/>
                    </Header>
                    <NavBar/>
                    <div className="container grid">
                        <Outlet/>
                    </div>
                    <div className="fading" onClick={this.handleMobileMenuToggle}></div>
                </div>
                <div className="mobile-menu">
                    <Header onMenuToggle={this.handleMobileMenuToggle}/>
                    <NavBar appearance="mobile" onAfterNavigate={this.handleMobileMenuToggle}/>
                </div>
                <Tooltip id={TOOLTIP_ID}/>
                <ScrollToTop showUnder={100}>
                    <div className="scroll-button"></div>
                </ScrollToTop>
            </div>
        );
    }
}

const RoutedAppContainer = withRouter(AppContainer);

class App extends React.Component {
    state = {
        isBrowserSupported: true
    };

    componentDidMount() {
        const isBrowserSupported = ServiceFactory.global().browserService().isCurrentBrowserSupported();
        this.setState({isBrowserSupported});
    }

    componentDidCatch(error, errorInfo) {
        ServiceFactory
            .global()
            .errorReportingService()
            .captureComponentError(error, errorInfo);
    }

    render() {
        if (!this.state.isBrowserSupported) {
            return <UnsupportedPage/>;
        }

        return (
            <BrowserRouter basename={__BASE_PATH__}>
                <Routes>
                    <Route path={routes.root} element={<RoutedAppContainer/>}>
                        <Route index lazy={lazyPage(() => import('./pages/MainPage'))}/>
                        <Route path={routes.blocks.one(routeParams.blockHeight)} lazy={lazyPage(() => import('./pages/SingleBlockPage'))}/>
                        <Route path={routes.blocks.list} lazy={lazyPage(() => import('./pages/BlocksPage'))}/>
                        <Route path={routes.finalityInfo.list} lazy={lazyPage(() => import('./pages/FinalityInfoPage'))}/>
                        <Route path={routes.transactions.one(routeParams.transactionId)} lazy={lazyPage(() => import('./pages/SingleTransactionPage'))}/>
                        <Route path={routes.leases.one(routeParams.leaseId)} lazy={lazyPage(() => import('./pages/SingleLeasePage'))}/>
                        <Route path={routes.addresses.one(routeParams.address)} lazy={lazyPage(() => import('./pages/SingleAddressPage'))}/>
                        <Route path={routes.addresses.one(routeParams.address, routeParams.tab)} lazy={lazyPage(() => import('./pages/SingleAddressPage'))}/>
                        <Route path={routes.aliases.one(routeParams.alias)} lazy={lazyPage(() => import('./pages/SingleAliasPage'))}/>
                        <Route path={routes.assets.one(routeParams.assetId)} lazy={lazyPage(() => import('./pages/SingleAssetPage'))}/>
                        <Route path={routes.nodes.list} lazy={lazyPage(() => import('./pages/NodesPage'))}/>
                        <Route path={routes.peers.list} lazy={lazyPage(() => import('./pages/PeersPage'))}/>
                        <Route path={routes.faucet} lazy={lazyPage(() => import('./pages/FaucetPage'))}/>
                        <Route path={routes.converters} lazy={lazyPage(() => import('./pages/ConvertEthPage'))}/>
                    </Route>
                </Routes>
            </BrowserRouter>
        );
    }
}

export default App;
