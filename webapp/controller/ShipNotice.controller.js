sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/Fragment",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/BusyIndicator",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], (Controller, Fragment, JSONModel, BusyIndicator, Filter, FilterOperator) => {
    "use strict";

    return Controller.extend("com.rockman.zmmmanagepurchaseorder.controller.ShipNotice", {
      onInit() {
			this.getRouter().getRoute("ShipNotice").attachPatternMatched(this._onRoutePatternMatched, this);
		},
		getRouter: function () {
			return sap.ui.core.UIComponent.getRouterFor(this);
		},
        _onRoutePatternMatched: function (oEvent) {
			var oArgs = oEvent.getParameter("arguments");
			// if (oArgs.PONumber) {
			// 	this.getPODetails1(oArgs.PONumber);
			// }
		},
    });
});