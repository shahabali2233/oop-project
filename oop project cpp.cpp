#include <iostream>
#include <vector>
#include <string>
using namespace std;

class Product {
private:
    string brand;
    string name;
    string category;
    float price;

public:
    Product(string b, string n, string c, float p) {
        brand = b;
        name = n;
        category = c;
        price = p;
    }

    void display() const {
        cout << "Brand: " << brand << endl;
        cout << "Name: " << name << endl;
        cout << "Category: " << category << endl;
        cout << "Price: $" << price << endl;
    }

    string getName() {
        return name;
    }
};

class Inventory {
private:
    vector<Product> products;

public:
    void addProduct() {
        string brand, name, category;
        float price;

        cout << "Enter Product Brand: ";
        cin >> brand;
        cout << "Enter Product Name: ";
        cin >> name;
        cout << "Enter Product Category: ";
        cin >> category;
        cout << "Enter Product Price: ";
        cin >> price;

        products.push_back(Product(brand, name, category, price));
        cout << "Product Added Successfully"<<endl;
    }

    void removeProduct() {
        string name;
        cout << "Enter Product Name to Remove: ";
        cin >> name;

        for(int i = 0; i < products.size(); i++) {
            if(products[i].getName() == name) {
                products.erase(products.begin() + i);
                cout << "Product Removed Successfully"<<endl;
                return;
            }
        }
        cout << "Product Not Found"<<endl;
    }

    void showInventory() {
        if(products.empty()) {
            cout << "Inventory is Empty"<<endl;
            return;
        }

        cout << "Product Inventory "<<endl;
        for(const auto &p : products) {
            Inventory display();
        }
    }
};

int main() {
    Inventory inv;
    int choice;

    while(true) {
        cout << "1. Add Product"<<endl;
        cout<<"2. Remove Product"<<endl;
        cout<<"3. Show Inventory"<<endl;
        cout<<"4. Exit"<<endl;
        cout<<"Enter Your Choice: "<<endl;
        cin >> choice;

        switch(choice) {
            case 1: inv.addProduct(); break;
            case 2: inv.removeProduct(); break;
            case 3: inv.showInventory(); break;
            case 4: return 0;
            default: cout << "Invalid Choice"<<endl;
        }
    }
}
