sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/core/Fragment",
  "sap/ui/model/json/JSONModel",
  "sap/ui/core/BusyIndicator",
  "sap/ui/model/Filter",
  "sap/ui/model/FilterOperator",
  "sap/m/MessageToast",
  "sap/m/MessageBox"
], (Controller, Fragment, JSONModel, BusyIndicator, Filter, FilterOperator, MessageToast, MessageBox) => {
  "use strict";
  var viewModel;
  return Controller.extend("com.rockman.zmmmanagepurchaseorder.controller.ServiceInvoice", {
    onInit() {
      this.getOwnerComponent().getRouter().getRoute("ServiceInvoice").attachPatternMatched(this._onRoutePatternMatched, this);
      viewModel = this.getOwnerComponent().getModel("viewModel");
      var sData = sessionStorage.getItem("PO_DATA");
      if (sData) {
        viewModel.setData(JSON.parse(sData));
      }
    },

    _onRoutePatternMatched: function (oEvent) { },

    onAmountLiveChange: function (oEvent) {
      var oInput = oEvent.getSource();
      var sValue = oEvent.getParameter("value"); // latest typed value
      var oBinding = oInput.getBinding("value");
      var sPath = oBinding.getPath();             // ServiceAmt / TaxAmt
      var oContext = oBinding.getContext();
      var oViewModel = viewModel;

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
    },

    onCreateShipNoticeSubmit: function (oEvent) {
      BusyIndicator.show();
      var oModelData = viewModel.getData();
      var arr = [];
      var data = {
        "ZpoNumber": oModelData.Ebeln,
        "ZpoType": oModelData.Bsart,
        "Zsupplier": oModelData.Sname,
        "ZinvoiceNumber": oModelData.Invoiceno || "",
        "ZinvoiceDate": oModelData.Invoicedt || "",
        "ZewayBill": "",
        "ZvehicleRegNo": "",
        "ZdriverName": "",
        "ZvehicleType": "",
        "ZtransporterName": "",
        "ZfrieghtValue": "",
        "ZotherValue": "",
        "ZinvoiceFrieght": "",
        "ZasnNumber": "",
        "ZasnStatus": "",
        "Zupload": this._sZupload || "",
        "Shiphdrtoitem": arr
      };
      var model = this.getOwnerComponent().getModel();
      var that = this;
      model.create("/ETY_SHIP_HEADERSet", data, {
        success: function (oResponse) {
          MessageBox.success("Successfully Submitted");
          BusyIndicator.hide();
          that.getOwnerComponent().getRouter().navTo("RoutePurchaseOrderList");
        },
        error: function (oError) {
          MessageBox.error("Not submitted");
          BusyIndicator.hide();
        }
      });
    },

    onFileChange: function (oEvent) {
      BusyIndicator.show();
      var oFile = oEvent.getParameter("files")[0];
      if (!oFile) {
        BusyIndicator.hide();
        return;
      }
      var that = this;
      var oReader = new FileReader();
      oReader.onload = function (e) {
        // Full Base64 string
        var sBase64 = e.target.result;
        // Remove metadata part (important)
        var sCleanBase64 = sBase64.split(",")[1];
        // Get file name
        var sFileName = oFile.name;
        // Get extension
        var sExtension = sFileName.split('.').pop();
        // Prepare format
        var sZupload = sFileName + "/" + sCleanBase64 + "/" + sExtension;
        // Store it (optional)
        that._sZupload = sZupload;
        console.log("Formatted ZUPLOAD:", sZupload);
      };
      oReader.readAsDataURL(oFile);
      BusyIndicator.hide();
    }

  });
});