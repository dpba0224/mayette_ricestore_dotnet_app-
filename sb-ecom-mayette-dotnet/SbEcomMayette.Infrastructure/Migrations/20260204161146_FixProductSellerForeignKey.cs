using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SbEcomMayette.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class FixProductSellerForeignKey : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_products_User_seller_id",
                table: "products");

            migrationBuilder.AddForeignKey(
                name: "FK_products_users_seller_id",
                table: "products",
                column: "seller_id",
                principalTable: "users",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_products_users_seller_id",
                table: "products");

            migrationBuilder.AddForeignKey(
                name: "FK_products_User_seller_id",
                table: "products",
                column: "seller_id",
                principalTable: "User",
                principalColumn: "UserId");
        }
    }
}
