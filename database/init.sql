CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE user_role AS ENUM ('admin', 'customer', 'delivery');

CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(20),
    address TEXT,
    password_hash VARCHAR(255) NOT NULL,
    role user_role NOT NULL DEFAULT 'customer'
);

CREATE TABLE product (
    product_id SERIAL PRIMARY KEY,
    product_name VARCHAR(150) NOT NULL,
    price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
    stock_quantity INT NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
    image_url TEXT
);

CREATE TABLE order_status (
    status_id SERIAL PRIMARY KEY,
    status_name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE orders (
    order_id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(user_id),
    status_id INT NOT NULL REFERENCES order_status(status_id) DEFAULT 1,
    order_date TIMESTAMP NOT NULL DEFAULT NOW(),
    total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0
);

CREATE TABLE order_item (
    order_id INT NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
    product_id INT NOT NULL REFERENCES product(product_id),
    quantity INT NOT NULL CHECK (quantity > 0),
    item_price DECIMAL(10, 2) NOT NULL,
    PRIMARY KEY (order_id, product_id)
);

CREATE TABLE order_tracking (
    tracking_id SERIAL PRIMARY KEY,
    order_id INT NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
    status_id INT NOT NULL REFERENCES order_status(status_id),
    status_date TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE payment (
    payment_id SERIAL PRIMARY KEY,
    order_id INT NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
    payment_method VARCHAR(50) NOT NULL,
    payment_status VARCHAR(20) NOT NULL DEFAULT 'Completed'
);

CREATE OR REPLACE FUNCTION fn_stock_guard()
RETURNS TRIGGER AS $$
BEGIN
    IF (SELECT stock_quantity FROM product WHERE product_id = NEW.product_id) < NEW.quantity THEN
        RAISE EXCEPTION 'Insufficient stock for product ID %', NEW.product_id;
    END IF;
    UPDATE product SET stock_quantity = stock_quantity - NEW.quantity WHERE product_id = NEW.product_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_stock_guard
BEFORE INSERT ON order_item
FOR EACH ROW EXECUTE FUNCTION fn_stock_guard();

CREATE OR REPLACE FUNCTION fn_auto_total()
RETURNS TRIGGER AS $$
DECLARE
    v_order_id INT;
BEGIN
    IF TG_OP = 'DELETE' THEN
        v_order_id := OLD.order_id;
    ELSE
        v_order_id := NEW.order_id;
    END IF;
    UPDATE orders SET total_amount = COALESCE(
        (SELECT SUM(quantity * item_price) FROM order_item WHERE order_id = v_order_id), 0
    ) WHERE order_id = v_order_id;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_auto_total
AFTER INSERT OR UPDATE OR DELETE ON order_item
FOR EACH ROW EXECUTE FUNCTION fn_auto_total();

CREATE OR REPLACE FUNCTION fn_history_logger()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.status_id IS DISTINCT FROM NEW.status_id THEN
        INSERT INTO order_tracking (order_id, status_id, status_date)
        VALUES (NEW.order_id, NEW.status_id, NOW());
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_history_logger
AFTER UPDATE OF status_id ON orders
FOR EACH ROW EXECUTE FUNCTION fn_history_logger();

CREATE OR REPLACE FUNCTION fn_place_order(p_user_id INT, p_items JSONB, p_payment_method VARCHAR)
RETURNS INT AS $$
DECLARE
    v_order_id INT;
    v_item JSONB;
    v_product_price DECIMAL(10,2);
BEGIN
    INSERT INTO orders (user_id, status_id, order_date, total_amount)
    VALUES (p_user_id, 1, NOW(), 0)
    RETURNING order_id INTO v_order_id;

    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        SELECT price INTO v_product_price FROM product WHERE product_id = (v_item->>'product_id')::INT;
        IF NOT FOUND THEN
            RAISE EXCEPTION 'Product ID % not found', v_item->>'product_id';
        END IF;
        INSERT INTO order_item (order_id, product_id, quantity, item_price)
        VALUES (v_order_id, (v_item->>'product_id')::INT, (v_item->>'quantity')::INT, v_product_price);
    END LOOP;

    INSERT INTO payment (order_id, payment_method, payment_status)
    VALUES (v_order_id, p_payment_method, 'Completed');

    INSERT INTO order_tracking (order_id, status_id, status_date)
    VALUES (v_order_id, 1, NOW());

    RETURN v_order_id;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE VIEW vw_sales_summary AS
SELECT
    p.product_id,
    p.product_name,
    COUNT(DISTINCT oi.order_id) AS total_orders,
    SUM(oi.quantity) AS total_quantity_sold,
    SUM(oi.quantity * oi.item_price) AS total_revenue,
    DATE_TRUNC('month', o.order_date) AS month
FROM order_item oi
JOIN product p ON p.product_id = oi.product_id
JOIN orders o ON o.order_id = oi.order_id
GROUP BY p.product_id, p.product_name, DATE_TRUNC('month', o.order_date);

INSERT INTO order_status (status_name) VALUES
('Placed'), ('Packed'), ('Shipped'), ('Delivered'), ('Cancelled');

INSERT INTO users (name, email, phone, address, password_hash, role) VALUES
('Admin User', 'admin@demo.com', '1234567890', '123 Admin Street', crypt('password123', gen_salt('bf', 10)), 'admin'),
('John Customer', 'john@demo.com', '9876543210', '456 Customer Avenue', crypt('password123', gen_salt('bf', 10)), 'customer'),
('Jane Buyer', 'jane@demo.com', '5551234567', '789 Buyer Lane', crypt('password123', gen_salt('bf', 10)), 'customer'),
('Dave Driver', 'dave@demo.com', '5559876543', '321 Delivery Road', crypt('password123', gen_salt('bf', 10)), 'delivery');

INSERT INTO product (product_name, price, stock_quantity, image_url) VALUES
('Wireless Headphones', 79.99, 50, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop'),
('Smart Watch', 199.99, 30, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop'),
('Laptop Stand', 45.99, 75, 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=400&fit=crop'),
('Mechanical Keyboard', 129.99, 40, 'https://images.unsplash.com/photo-1541140532154-b024d1c0c78e?w=400&h=400&fit=crop'),
('USB-C Hub', 39.99, 100, 'https://images.unsplash.com/photo-1625842268584-8f3296236761?w=400&h=400&fit=crop'),
('Portable Charger', 29.99, 80, 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=400&h=400&fit=crop'),
('Webcam HD', 59.99, 60, 'https://images.unsplash.com/photo-1587826080692-f439cd0b70da?w=400&h=400&fit=crop'),
('Mouse Pad XL', 19.99, 120, 'https://images.unsplash.com/photo-1563297007-0686b7003af7?w=400&h=400&fit=crop'),
('Bluetooth Speaker', 89.99, 45, 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=400&fit=crop'),
('Phone Case', 14.99, 200, 'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=400&h=400&fit=crop');

SELECT fn_place_order(2, '[{"product_id": 1, "quantity": 1}, {"product_id": 4, "quantity": 1}]'::JSONB, 'Credit Card');
SELECT fn_place_order(3, '[{"product_id": 2, "quantity": 1}, {"product_id": 6, "quantity": 2}]'::JSONB, 'Debit Card');

UPDATE orders SET status_id = 2 WHERE order_id = 1;
UPDATE orders SET status_id = 3 WHERE order_id = 1;
