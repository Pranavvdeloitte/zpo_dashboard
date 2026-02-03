/*global QUnit*/

sap.ui.define([
	"com/rockman/zmmmanagepurchaseorder/controller/PurchaseOrderList.controller"
], function (Controller) {
	"use strict";

	QUnit.module("PurchaseOrderList Controller");

	QUnit.test("I should test the PurchaseOrderList controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
