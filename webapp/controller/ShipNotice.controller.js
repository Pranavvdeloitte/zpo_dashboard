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
  var viewModel, aItemsArray = [];
  return Controller.extend("com.rockman.zmmmanagepurchaseorder.controller.ShipNotice", {
    onInit() {
      this._loadScript("libs/qrcode.min.js");
      this._loadScript("libs/jspdf.umd.min.js");
      this.getRouter().getRoute("ShipNotice").attachPatternMatched(this._onRoutePatternMatched, this);
      viewModel = this.getOwnerComponent().getModel("viewModel");
      var sData = sessionStorage.getItem("PO_DATA");
      if (sData) {
        viewModel.setData(JSON.parse(sData));
      }
    },

    _loadScript: function (sPath) {

      return new Promise(function (resolve, reject) {

        var sUrl = sap.ui.require.toUrl("com/rockman/zmmmanagepurchaseorder/" + sPath);

        var oScript = document.createElement("script");
        oScript.src = sUrl;
        oScript.onload = resolve;
        oScript.onerror = reject;

        document.head.appendChild(oScript);

      });
    },
    getRouter: function () {
      return sap.ui.core.UIComponent.getRouterFor(this);
    },

    _onRoutePatternMatched: function (oEvent) {
      var oArgs = oEvent.getParameter("arguments");
      var oTable = this.getView().byId("idItemTable");
      if (oTable) {
        oTable.removeSelections(true);   // sap.m.Table
      }
      // if (oArgs.PONumber) {
      // 	this.getPODetails1(oArgs.PONumber);
      // }
    },

    onSelectItem: function (oEvent) {
      var aItems = oEvent.getSource().getSelectedItems();
      aItemsArray = [];
      if (!!aItems.length) {
        aItems.filter(function (oItems) {
          var obj = {};
          obj.ZpoLineItem = oItems.getBindingContext("viewModel").getProperty("Ebelp");;
          obj.ZpoNumber = "";
          obj.Zmaterial = oItems.getBindingContext("viewModel").getProperty("Matnr");
          obj.Zdescription = oItems.getBindingContext("viewModel").getProperty("Txz01");
          obj.ZopenQuantity = "";
          obj.ZperUnitPrice = "";
          obj.ZshipQuantity = "";
          obj.ZshipQuantityPrice = "";
          obj.ZgstAmount = "";
          obj.Zbatch = "";
          obj.ZmanfDate = "";
          obj.Znet_price = "";
          obj.Zpen_ampunt = "";
          obj.Ztaxes = "";
          obj.Ztotal = "";
          obj.ZexpireDate = "";
          aItemsArray.push(obj);
        });
      }
    },

    onCreateShipNoticeSubmit: function (oEvent) {
      BusyIndicator.show();
      var oModelData = viewModel.getData();
      var data = {
        "ZpoNumber": oModelData.Ebeln,
        "ZpoType": oModelData.Bsart,
        "Zsupplier": oModelData.Sname,
        "ZinvoiceNumber": oModelData.Invoiceno || "",
        "ZinvoiceDate": "",
        "ZewayBill": oModelData.Ewaybill || "",
        "ZvehicleRegNo": oModelData.Vehicleregno || "",
        "ZdriverName": oModelData.Drivername || "",
        "ZvehicleType": oModelData.Vehicletype || "",
        "ZtransporterName": oModelData.Transportname || "",
        "ZfrieghtValue": "",
        "ZotherValue": "",
        "ZinvoiceFrieght": "",
        "ZasnNumber": "",
        "ZasnStatus": "",
        "Zupload": this._sZupload || "",
        "Shiphdrtoitem": aItemsArray
      };
      var model = this.getOwnerComponent().getModel();
      var that = this;
      model.create("/ETY_SHIP_HEADERSet", data, {
        success: function (oResponse) {
          BusyIndicator.hide();
          that.onGenerateQR();
          MessageBox.success("Successfully Submitted and the invoice is downloaded", {
            title: "Success",
            actions: "Ok",
            onClose: function (oAction) {
              BusyIndicator.show();
              that.getRouter().navTo("RoutePurchaseOrderList");
              BusyIndicator.hide();
            }
          });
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
    },

    onGenerateQR: function () {
      // var sData = [
      //   "5600005493",
      //   "5300000001",
      //   "l13"
      // ].join("|") + "|"; // From backend or generated

      // var sEncoded = encodeURIComponent(sData);
      // //Build full URL to your app
      // var sUrl = window.location.origin +
      //   window.location.pathname +
      //   "?qrdata=" + sEncoded;

      var sUrl = "https://pranavvdeloitte.github.io/qr-demo/index.html?id=MAT123&name=Steel&qty=25";
      // Create URL to display page

      // var oContainer;
      // var oHtml = this.byId("qrHtml");
      // oHtml.setContent("<div id='qrContainer'></div>");

      // setTimeout(function () {
      //   oContainer = document.getElementById("qrContainer");
      //   if (!oContainer) {
      //     sap.m.MessageToast.show("QR container not found");
      //     return;
      //   }
      //   new QRCode(oContainer, {
      //     text: sUrl,
      //     width: 200,
      //     height: 200,
      //     correctLevel: QRCode.CorrectLevel.L
      //   });
      // }, 20);

      // setTimeout(function () {
      //   const { jsPDF } = window.jspdf;
      //   var oCanvas = oContainer.querySelector("canvas");
      //   var imgData = oCanvas.toDataURL("image/png");
      //   var pdf = new jsPDF("p", "mm", "a4");
      //   pdf.text("QR Code", 90, 20);
      //   pdf.addImage(imgData, "PNG", 55, 40, 100, 100);
      //   pdf.save("QRCode.pdf");
      // }, 30);

      var oTempDiv = document.createElement("div");
      new QRCode(oTempDiv, {
        text: sUrl,
        width: 200,
        height: 200,
        correctLevel: QRCode.CorrectLevel.L
      });

      // Wait for QR to render
      setTimeout(function () {
        var canvas = oTempDiv.querySelector("canvas");
        if (!canvas) {
          sap.m.MessageToast.show("QR generation failed");
          return;
        }
        var imgData = canvas.toDataURL("image/png");
        const { jsPDF } = window.jspdf;
        var doc = new jsPDF("p", "mm", "a4");
        doc.text("QR Code", 90, 20);
        doc.addImage(imgData, "PNG", 55, 40, 100, 100);
        doc.save("QR_Code.pdf");
      }, 20);   // important: give enough time
    }
  });
});