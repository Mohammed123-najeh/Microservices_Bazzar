<?php

$router->get('/', function () {
    return 'Order Service is running!';
});

$router->post('/purchase/{itemNumber}', 'PurchaseController@purchase');
$router->post('/purchase/replicate', 'PurchaseController@replicateOrder');

