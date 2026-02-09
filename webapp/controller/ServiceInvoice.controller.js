sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/Fragment",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/BusyIndicator",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], (Controller, Fragment, JSONModel, BusyIndicator, Filter, FilterOperator) => {
    "use strict";

    return Controller.extend("com.rockman.zmmmanagepurchaseorder.controller.ServiceInvoice", {
        onAmountLiveChange: function (oEvent) {
            var oInput = oEvent.getSource();
            var sValue = oEvent.getParameter("value"); // latest typed value
            var oBinding = oInput.getBinding("value");
            var sPath = oBinding.getPath();             // ServiceAmt / TaxAmt
            var oContext = oBinding.getContext();
            var oViewModel = this.getView().getModel("viewModel");

            // 🔹 Force latest value into model
            oViewModel.setProperty(oContext.getPath() + "/" + sPath, parseFloat(sValue) || 0);

            // 🔹 Now recalculate totals
            var aItems = oViewModel.getProperty("/ETY_POITEMSSet/results") || [];

            var oTotals = {
                serviceTotal: 0,
                taxTotal: 0,
                netTotal: 0
            };

            aItems.forEach(function (oItem) {
                oTotals.serviceTotal += Number(oItem.ServiceAmt) || 0;
                oTotals.taxTotal += Number(oItem.TaxAmt) || 0;
            });

            oTotals.netTotal = oTotals.serviceTotal + oTotals.taxTotal;

            oViewModel.setProperty("/totals", oTotals);
        }

    });
});